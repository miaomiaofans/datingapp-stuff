<template>
	<view class="main">
		<nv :config="config"></nv>
		<van-divider hairline customStyle="width:90%;margin: 0 auto;margin-top:5%;" />
		
		<!-- 加载动画 -->
		<view v-if="loading" style="text-align: center; padding: 50px;">
			<van-loading type="spinner" color="#1989fa" />
			<view style="color: #999; font-size: 12px; margin-top: 10px;">配置加载中...</view>
		</view>

		<form v-else @submit="onFormSubmit">
			<van-cell-group inset>
				<van-cell center title="头像" size="large">
					<button class="avatar-wrapper" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
						<image class="avatar" :src="userInfo.avatar || 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'"></image>
					</button>
				</van-cell>
				
				<van-cell title="昵称" size="large">
					<input type="nickname" class="weui-input" placeholder="请输入昵称" v-model="userInfo.nickname" @change="onNicknameChange" />
				</van-cell>
				
				<!-- 性别 -->
				<van-cell @click="field_radio_cell('gender')" title="性别" size="large" is-link>
					<view>{{ userInfo.gender || '请选择' }}</view>
				</van-cell>
				
				<van-cell @click="field_radio_cell('birthday')" title="出生年月" size="large" is-link>
					<view>{{ userInfo.birthday || '请选择' }}</view>
				</van-cell>
				
				<!-- 身高 -->
				<van-cell @click="pick_cell('height')" title="身高" size="large" is-link>
					<view>{{ userInfo.height ? userInfo.height + ' cm' : '请选择' }}</view>
				</van-cell>
				
				<!-- 体重 -->
				<van-cell @click="pick_cell('weight')" title="体重" size="large" is-link>
					<view>{{ userInfo.weight ? userInfo.weight + ' kg' : '请选择' }}</view>
				</van-cell>
				
				<!-- 学历 -->
				<van-cell @click="field_radio_cell('education')" title="学历" size="large" is-link>
					<view>{{ userInfo.education || '请选择' }}</view>
				</van-cell>
				
				<!-- 年收入 (新增) -->
				<van-cell @click="field_radio_cell('income')" title="年收入" size="large" is-link>
					<view>{{ userInfo.income || '请选择' }}</view>
				</van-cell>
				
				<van-cell @click="field_radio_cell('city')" title="所在城市" size="large" is-link>
					<view>{{ userInfo.city || '请选择' }}</view>
				</van-cell>
				
				<van-cell @click="field_radio_cell('bio')" title="个人简介" size="large" is-link>
					<view class="text-ellipsis">{{ userInfo.bio || '一句话介绍自己' }}</view>
				</van-cell>
				
				<button class="btn" @click="save" type="primary" style="width: 90%;margin-top: 40rpx;">保存资料</button>
				<van-divider hairline customStyle="width:90%;margin: 0 auto;margin-top:10%;" />
			</van-cell-group>
		</form>

		<info-change ref="infoChange" :value_type="module.value_type" :title="module.title" :type="module.type"
			:options="options" :placeholder="module.placeholder" @returnData="finish">
		</info-change>
	</view>
</template>

<script>
	import infoChange from "@/components/info-change/info-change.vue";
	import '../../static/css/public/style.css';
	
	const db = uniCloud.database(); // 引入数据库引用
	
	export default {
		components: { infoChange },
		data() {
			return {
				loading: true, // 加载状态
				config: {
					title: '个人信息',
					bgColor: 'linear-gradient(90deg, RGB(122, 120, 255), RGB(103, 220, 225))',
					color: '#ffffff',
					hideback: false,
				},
				module: { show: false, title: '', type: '', value_type: '', placeholder: '' },
				options: [],
				
				userInfo: {
					openid: '', avatar: '', nickname: '', gender: '', birthday: '',
					height: '', weight: '', city: '', education: '', income: '', bio: ''
				},
				
				// 这里的 optData 不再写死，而是等待从云端填充
				optData: {
					gender: [],
					education: [],
					income: [],
					height: [],
					weight: []
				}
			}
		},
		onLoad() {
			// 1. 同时执行：拉取配置 + 读取本地缓存用户
			this.loadSysConfig();
			
			const cachedUser = uni.getStorageSync('userInfo');
			if (cachedUser) {
				this.userInfo = { ...this.userInfo, ...cachedUser };
			}
		},
		methods: {
			// --- 核心升级：从云端拉取配置 ---
			async loadSysConfig() {
				try {
					// 直接查询 sys_config 表里的 user_options 记录
					// 注意：这里用 JQL (clientDB) 直接查，需要确保 sys_config 表权限是可读的
					// 如果嫌麻烦，也可以写个云函数查，但 JQL 更简单
					const res = await db.collection('sys_config').doc('user_options').get();
					
					if (res.result.data.length > 0) {
						const config = res.result.data[0];
						
						// 填充下拉选项
						// 注意：我们的组件需要 {label, value} 格式，所以要做个 map 转换
						this.optData.gender = config.gender.map(item => ({label: item, value: item}));
						this.optData.education = config.education.map(item => ({label: item, value: item}));
						this.optData.income = config.income.map(item => ({label: item, value: item}));
						
						// 动态生成身高体重
						for (let i = config.height_range.min; i <= config.height_range.max; i++) {
							this.optData.height.push(i);
						}
						for (let i = config.weight_range.min; i <= config.weight_range.max; i++) {
							this.optData.weight.push(i);
						}
						
						console.log('配置加载成功:', this.optData);
					}
				} catch (e) {
					console.error('配置加载失败，使用兜底数据', e);
					// 兜底数据（防止断网时空白）
					this.optData.gender = [{label:'男', value:'男'}, {label:'女', value:'女'}];
				} finally {
					this.loading = false; // 关闭加载动画
				}
			},
			
			onChooseAvatar(e) {
				this.userInfo.avatar = e.detail.avatarUrl;
			},
			onNicknameChange(e) {
				this.userInfo.nickname = e.detail.value;
			},
			
			field_radio_cell(type) {
				let title = '';
				let typeMode = 'radio'; 
				this.options = [];
				
				switch(type) {
					case 'gender': title = '性别'; this.options = this.optData.gender; break;
					case 'education': title = '学历'; this.options = this.optData.education; break;
					case 'income': title = '年收入'; this.options = this.optData.income; break;
					case 'city': 
						title = '所在城市'; typeMode = 'textarea'; 
						this.module.placeholder = '请输入所在城市'; break;
					case 'bio': 
						title = '个人简介'; typeMode = 'textarea'; 
						this.module.placeholder = '简单介绍一下自己...'; break;
					case 'birthday': title = '出生年月'; typeMode = 'date'; break;
				}
				
				this.module.title = title;
				this.module.type = typeMode;
				this.module.value_type = type;
				if (typeMode !== 'date') {
					this.$refs['infoChange'].value = this.userInfo[type];
				}
				this.$refs['infoChange'].action_open();
			},
			
			pick_cell(type) {
				this.module.value_type = type;
				this.module.type = 'picker';
				if (type === 'height') {
					this.module.title = '身高(cm)'; this.options = this.optData.height;
				} else if (type === 'weight') {
					this.module.title = '体重(kg)'; this.options = this.optData.weight;
				}
				this.$refs['infoChange'].showPop();
			},
			
			finish(data) {
				const key = data.type;
				let val = data.value;
				if (key === 'height' || key === 'weight') {
					val = val.value;
				} else if (key === 'birthday') {
					let d = new Date(val);
					val = `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
				}
				this.userInfo[key] = val;
			},
			
			async save() {
				uni.showLoading({ title: '保存中...' });
				try {
					if (this.userInfo.avatar && (this.userInfo.avatar.startsWith('http://tmp') || this.userInfo.avatar.startsWith('wxfile'))) {
						const uploadRes = await uniCloud.uploadFile({
							filePath: this.userInfo.avatar,
							cloudPath: `avatar/${Date.now()}.jpg`
						});
						this.userInfo.avatar = uploadRes.fileID;
					}
					
					const res = await uniCloud.callFunction({
						name: 'update_user_info',
						data: this.userInfo
					});
					
					if (res.result.code === 0) {
						uni.setStorageSync('userInfo', this.userInfo);
						uni.showToast({ title: '保存成功', icon: 'success' });
						setTimeout(() => { uni.navigateBack(); }, 1500);
					} else {
						uni.showToast({ title: '保存失败', icon: 'none' });
					}
				} catch (e) {
					console.error(e);
					uni.showToast({ title: '网络错误', icon: 'none' });
				} finally {
					uni.hideLoading();
				}
			}
		}
	}
</script>

<style>
.avatar-wrapper { padding: 0; width: 50px !important; height: 50px !important; border-radius: 8px; background-color: #f2f2f2; border: none; display: flex; justify-content: center; align-items: center; }
.avatar-wrapper::after { border: none; }
.avatar { width: 50px; height: 50px; border-radius: 8px; }
.weui-input { height: 40px; line-height: 40px; text-align: right; }
.text-ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 200px; }
</style>