<template>
	<view class="main-no-color">
		<nv :config="config"></nv>
		<view style="padding: 20px;">
			<view style="margin-bottom: 20px; color: #666; font-size: 14px;">
				请上传您的生活照（最多9张）
			</view>
			
			<!-- 核心组件：uni-file-picker -->
			<!-- v-model="fileList" 绑定显示的文件 -->
			<!-- auto-upload="false" 关闭默认上传，我们要手动控制 -->
			<uni-file-picker 
				ref="files" 
				v-model="fileList" 
				file-mediatype="image" 
				mode="grid" 
				file-extname="png,jpg,jpeg"
				:limit="9" 
				:auto-upload="false"
				@select="select" 
				@delete="del"
			/>
			
			<view style="margin-top: 40px;">
				<button type="warn" @click="save" :disabled="uploading" :loading="uploading">保存相册</button>
			</view>
		</view>
	</view>
</template>

<script>
	import '../../static/css/public/style.css';
	
	export default {
		data() {
			return {
				config: {
					title: '我的照片',
					bgColor: 'linear-gradient(90deg, RGB(122, 120, 255), RGB(103, 220, 225))',
					color: '#ffffff',
					hideback: false,
				},
				openid: '',
				fileList: [], // 用于组件显示 [{url: '...', name: '...'}, ...]
				cloudUrls: [], // 最终要存到数据库的纯链接数组 ['http...', 'http...']
				uploading: false
			}
		},
		onLoad() {
			// 从本地缓存拿 openid，比参数传更稳
			const userInfo = uni.getStorageSync('userInfo');
			if (userInfo) {
				this.openid = userInfo.openid;
				this.loadPhotos();
			} else {
				uni.showToast({ title: '未登录', icon: 'none' });
			}
		},
		methods: {
			// 1. 从云端拉取已上传的照片
			async loadPhotos() {
				uni.showLoading({ title: '加载中...' });
				try {
					const res = await uniCloud.callFunction({
						name: 'get_user_photos',
						data: { openid: this.openid }
					});
					
					if (res.result.code === 0) {
						// 拿到纯链接数组 ['http://...', 'http://...']
						this.cloudUrls = res.result.data;
						
						// 转换成 file-picker 需要的格式 [{url: '...', name: 'pic'}]
						this.fileList = this.cloudUrls.map((url, index) => ({
							"name": "photo" + index,
							"extname": "jpg",
							"url": url
						}));
					}
				} catch (e) {
					console.error(e);
				} finally {
					uni.hideLoading();
				}
			},
			
			// 2. 选择图片触发
			select(e) {
				console.log('选择图片:', e);
				// 手动将新选的图片加入 fileList
				// e.tempFiles 是本次选择的图片数组
				// 这里的关键是：uni-file-picker 内部其实已经维护了一份列表
                // 如果我们绑定了 v-model，理论上它会更新
                
                // 但为了保险，我们直接用组件传出来的最新列表（如果有的话），或者手动追加
                // 注意：e.tempFiles 包含的是标准格式 {path: '...', ...}
                
                // 这里的坑在于：不同版本的 uni-ui 返回的 e 结构不一样
                // 有时候 e 就是最新的完整列表，有时候只是本次新增的
                
                // 让我们尝试一种最稳妥的写法：
                // 不依赖 v-model 的自动更新，而是相信组件内部的 value
                // 但我们在 save 的时候，不要读 this.fileList，而是直接读组件实例的数据？不，那样太黑客了。
                
                // 正确做法：手动追加
                e.tempFiles.forEach(file => {
                    this.fileList.push({
                        ...file,
                        // 确保有 url 字段，方便后面统一处理
                        url: file.path || file.url
                    });
                });
                
                console.log('手动更新后的 fileList:', this.fileList);
			},
			
			// 3. 删除图片触发
			del(e) {
				console.log('删除图片:', e);
				// 组件会自动从 fileList 删掉，我们不用手动操作 fileList
			},
			
			// 4. 点击保存
			async save() {
				this.uploading = true;
				uni.showLoading({ title: '处理中...' });
				
				try {
                    // --- 调试：再次确认 fileList ---
					console.log('保存时 fileList 长度:', this.fileList.length);
                    console.log('保存时 fileList 内容:', JSON.stringify(this.fileList)); 
                    
                    // 如果长度为 0，说明数据没绑上，我们尝试从组件引用的 value 拿一下试试（死马当活马医）
                    if (this.fileList.length === 0) {
                        console.warn('fileList 为空，尝试读取组件内部数据...');
                        // 有时候组件内部属性叫 files 或者 fileList
                        if (this.$refs.files && this.$refs.files.files) {
                             this.fileList = this.$refs.files.files;
                             console.log('从组件内部抢救回来的数据:', this.fileList);
                        }
                    }
					
					let finalUrls = [];
					
					for (let i = 0; i < this.fileList.length; i++) {
                        let file = this.fileList[i];
						console.log(`正在处理第 ${i+1} 张图:`, file); 
						
						// 1. 判断是不是云端链接 (老图)
						// 这里的判断逻辑要宽松一点
						const url = file.url || file.path;
						
						// 如果 url 包含 http 且不包含 tmp/blob，或者是 cloud:// 开头
						if (url && (url.indexOf('http') === 0 || url.indexOf('cloud') === 0) && url.indexOf('tmp') === -1 && url.indexOf('blob') === -1) {
							console.log('>> 识别为老图:', url);
							finalUrls.push(url);
							continue;
						}
						
						// 2. 识别为新图
						let filePath = file.url || file.path;
						if (!filePath) {
							// 有时候 uni-file-picker 返回的对象，路径在 file.file.path 里... 真是够乱的
							if (file.file && file.file.path) {
								filePath = file.file.path;
							}
						}
						
						if (!filePath) {
							console.error('>> 跳过：无法获取文件路径', file);
							continue;
						}
						
						console.log('>> 准备上传新图:', filePath);
						
						const uploadRes = await uniCloud.uploadFile({
							filePath: filePath,
							cloudPath: `album/${Date.now()}_${Math.random().toString(36).slice(-6)}.jpg`
						});
						
						console.log('>> 上传成功:', uploadRes.fileID);
						finalUrls.push(uploadRes.fileID);
					}
					
                    // ... 后面的更新数据库逻辑不变 ...
                    console.log('最终提交数组:', finalUrls);
                    
					const updateRes = await uniCloud.callFunction({
						name: 'update_user_photos',
						data: {
							openid: this.openid,
							photos: finalUrls
						}
					});
                    
                    if (updateRes.result.code === 0) {
						uni.showToast({ title: '保存成功', icon: 'success' });
						this.cloudUrls = finalUrls; // 更新本地缓存
						setTimeout(() => { uni.navigateBack(); }, 1500);
					} else {
						uni.showToast({ title: '保存失败', icon: 'none' });
					}

				} catch (e) {
					console.error('保存出错:', e);
                    uni.showToast({ title: '出错: ' + e.message, icon: 'none' });
				} finally {
					this.uploading = false;
					uni.hideLoading();
				}
			}
		}
	}
</script>

<style>
/* 覆盖一下默认样式 */
.uni-file-picker {
	padding: 10px;
}
</style>