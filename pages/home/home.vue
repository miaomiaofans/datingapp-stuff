<template>
	<view class="main-no-color" style="background-color: #f5f5f5; min-height: 100vh;">
		
		<!-- 简单的顶部标题栏 (适配刘海屏) -->
		<view :style="{ paddingTop: statusBarHeight + 'px', background: '#fff', position: 'sticky', top: 0, zIndex: 999, boxShadow: '0 1px 5px rgba(0,0,0,0.05)' }">
			<view style="height: 44px; display: flex; align-items: center; justify-content: center; font-weight: bold;">
				每日缘分
			</view>
		</view>

		<view class='content' style="padding: 10rpx;">
			<!-- 左边栏 -->
			<view class='left'>
				<block v-for="(item,index) in leftList" :key="item._id">
					<view class="user-card">
						<view class="image-container" @click="goDetail(item._id)">
							<image class='pic' mode="widthFix" :src='item.Cover'></image>
							
							<view class="image-overlay">
								<view class="name-age">
									<text class="name">{{ item.name }}</text>
									<text class="age">{{ item.info.split(' ')[1] }}</text> <!-- 提取年龄 -->
								</view>
								<view class="location-height">
									<text>{{ item.info }}</text>
								</view>
							</view>
						</view>
						
						<!-- 个人简介 -->
						<view class="desc-box">
							<text class="desc-text">{{ item.desc }}</text>
						</view>
						
						<!-- 操作按钮栏 -->
						<view class="action-bar">
							<view class="action-btn dislike" @click.stop="onSwipe(item, 'dislike', 'left', index)">
								<text class="btn-icon">✕</text>
							</view>
							<view class="action-btn like" @click.stop="onSwipe(item, 'like', 'left', index)">
								<text class="btn-icon">❤</text>
							</view>
						</view>
					</view>		
				</block>
			</view>
			
			<!-- 右边栏 -->
			<view class='right'>
				<block v-for="(item,index) in rightList" :key="item._id">
					<view class="user-card">
						<view class="image-container" @click="goDetail(item._id)">
							<image class='pic' mode="widthFix" :src='item.Cover'></image>
							<view class="image-overlay">
								<view class="name-age">
									<text class="name">{{ item.name }}</text>
									<text class="age">{{ item.info.split(' ')[1] }}</text>
								</view>
								<view class="location-height">
									<text>{{ item.info }}</text>
								</view>
							</view>
						</view>
						
						<view class="desc-box">
							<text class="desc-text">{{ item.desc }}</text>
						</view>
						
						<!-- 操作按钮栏 -->
						<view class="action-bar">
							<view class="action-btn dislike" @click.stop="onSwipe(item, 'dislike', 'right', index)">
								<text class="btn-icon">✕</text>
							</view>
							<view class="action-btn like" @click.stop="onSwipe(item, 'like', 'right', index)">
								<text class="btn-icon">❤</text>
							</view>
						</view>
					</view>			
				</block>
			</view>
		</view>
		
		<!-- 空状态提示 -->
		<view v-if="leftList.length === 0 && rightList.length === 0 && !loading" style="text-align: center; margin-top: 100rpx; color: #999;">
			<text>今日推荐已看完，明天再来吧~</text>
		</view>
	</view>
</template>

<script>
	import '../../static/css/public/style.css';
	
	export default {
		data() {
			return {
				leftList: [],
				rightList: [],
				loading: false,
				myUid: '',
				statusBarHeight: 20
			}
		},
		onLoad() {
			const sys = uni.getSystemInfoSync();
			this.statusBarHeight = sys.statusBarHeight;
		},
		onShow() {
			// 每次显示页面时，尝试获取用户信息
			const userInfo = uni.getStorageSync('userInfo');
			if(userInfo && userInfo._id){
				this.myUid = userInfo._id;
			}
			// 刷新数据 (如果你希望每次切回来都刷新，就放这里；否则放 onLoad)
			this.getCloudData();
		},
		onPullDownRefresh() {
			this.getCloudData();
		},
		methods: {
			goDetail(id) {
				if (!id) return;
				uni.navigateTo({
					url: '/pages/home/detail?id=' + id
				});
			},
			getCloudData() {
				this.loading = true;
				uni.showLoading({ title: '寻找缘分...' });
				
				uniCloud.callFunction({
					name: 'get_home_list',
					data: {
						my_uid: this.myUid // 核心：把我的ID传给后端，用于排除
					},
					success: (res) => {
						uni.stopPullDownRefresh();
						if (res.result.code === 0) {
							this.distributeData(res.result.data);
						} else {
							uni.showToast({ title: '加载失败', icon: 'none' });
						}
					},
					fail: (err) => {
						uni.stopPullDownRefresh();
						console.error(err);
					},
					complete: () => {
						this.loading = false;
						uni.hideLoading();
					}
				});
			},
			
			distributeData(list) {
				let left = [];
				let right = [];
				let lH = 0;
				let rH = 0;
				
				// 简单的左右分栏逻辑
				list.forEach((item, index) => {
					// 假设图片高度比例，模拟瀑布流布局
					let heightVal = parseInt(item.CoverHeight) || 400;
					
					// 简单的左右交替，实际可以根据高度判断
					if(index % 2 == 0) {
						left.push(item);
					} else {
						right.push(item);
					}
				});
				this.leftList = left;
				this.rightList = right;
			},
			
			// 点击喜欢或不喜欢
			async onSwipe(item, action, side, index) {
				if(!this.myUid){
					uni.showToast({ title: '请先登录', icon: 'none' });
					// 引导去登录页或弹出登录框
					setTimeout(() => {
						uni.switchTab({ url: '/pages/mine/mine' });
					}, 1000);
					return;
				}
				
				// 1. 本地立即移除该卡片 (UI 响应速度优先)
				if(side === 'left'){
					this.leftList.splice(index, 1);
				} else {
					this.rightList.splice(index, 1);
				}
				
				// 2. 异步调用云函数记录操作
				try {
					const res = await uniCloud.callFunction({
						name: 'swipe_user',
						data: {
							my_uid: this.myUid,
							target_uid: item._id,
							action: action // 'like' or 'dislike'
						}
					});
					
					if(res.result.code === 0) {
						if(res.result.is_match) {
							// 匹配成功！
							uni.showModal({
								title: '🎉 匹配成功！',
								content: `你和 ${item.name} 互相喜欢了！`,
								confirmText: '去聊天',
								cancelText: '继续逛',
								success: (modalRes) => {
									if (modalRes.confirm) {
										uni.switchTab({ url: '/pages/message/message' });
									}
								}
							});
						} else if (action === 'like') {
							uni.showToast({ title: '已喜欢', icon: 'none' });
						}
					}
				} catch(e) {
					console.error('操作失败', e);
					// 实际项目中可能需要把卡片恢复回去，这里简化处理
				}
			}
		}
	}
</script>

<style lang="scss">
/* 卡片样式 */
.user-card {
	background-color: #FFFFFF;
	border-radius: 16rpx;
	margin-bottom: 20rpx;
	overflow: hidden;
	box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.03);
}

.image-container {
	position: relative;
	width: 100%;
}

.pic {
	width: 100%;
	display: block;
	min-height: 300rpx; /* 防止图片未加载时高度塌陷 */
	background-color: #eee;
}

.image-overlay {
	position: absolute;
	bottom: 0;
	left: 0;
	width: 100%;
	background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
	color: #fff;
	padding: 30rpx 20rpx 20rpx;
	box-sizing: border-box;
}

.name-age {
	display: flex;
	align-items: center;
	margin-bottom: 6rpx;
}

.name {
	font-weight: bold;
	font-size: 32rpx;
	margin-right: 12rpx;
	text-shadow: 0 1px 2px rgba(0,0,0,0.3);
}

.age {
	font-size: 24rpx;
	background: rgba(255,255,255,0.2);
	padding: 2rpx 10rpx;
	border-radius: 20rpx;
}

.location-height {
	font-size: 24rpx;
	opacity: 0.9;
}

.desc-box {
	padding: 20rpx;
	font-size: 26rpx;
	color: #666;
	line-height: 1.4;
	/* 限制显示的行数 */
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
}

/* 按钮栏 */
.action-bar {
	display: flex;
	justify-content: space-around;
	padding: 10rpx 20rpx 30rpx;
}

.action-btn {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4rpx 10rpx rgba(0,0,0,0.1);
	transition: all 0.1s;
}

.action-btn:active {
	transform: scale(0.9);
}

.dislike {
	background-color: #fff;
	border: 1px solid #eee;
}

.dislike .btn-icon {
	color: #ff9f43;
	font-size: 32rpx;
}

.like {
	background: linear-gradient(135deg, #ff6b81, #ff4757);
}

.like .btn-icon {
	color: #fff;
	font-size: 36rpx;
}
</style>