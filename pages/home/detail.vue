<template>
	<view class="container">
		<!-- 返回按钮 -->
		<view class="back-btn" :style="{top: navTop + 'px'}" @click="goBack">
			<text style="font-size: 20px; font-weight: bold; padding-bottom: 4px;">←</text>
		</view>

		<!-- 1. 顶部轮播图 (展示相册) -->
		<swiper class="swiper" :indicator-dots="true" :autoplay="true" :interval="3000" :duration="1000">
			<!-- 如果相册有图，显示相册；否则显示头像 -->
			<block v-if="photoList.length > 0">
				<swiper-item v-for="(item, index) in photoList" :key="index">
					<image :src="item" mode="aspectFill" class="slide-image" @click="previewImage(index)"></image>
				</swiper-item>
			</block>
			<block v-else>
				<swiper-item>
					<image :src="userInfo.avatar" mode="aspectFill" class="slide-image"></image>
				</swiper-item>
			</block>
		</swiper>

		<!-- 2. 信息卡片 -->
		<view class="info-card">
			<view class="header-row">
				<text class="nickname">{{ userInfo.nickname || '神秘用户' }}</text>
				<text class="gender-tag" :class="userInfo.gender === '女' ? 'female' : 'male'">
					{{ userInfo.gender === '女' ? '♀' : '♂' }} {{ userInfo.age || '?' }}岁
				</text>
			</view>
			
			<view class="sub-info">
				<text class="city">{{ userInfo.city || '未知城市' }}</text>
			</view>
			
			<!-- 标签墙 -->
			<view class="tags-row">
				<view class="tag" v-if="userInfo.height">{{ userInfo.height }}cm</view>
				<view class="tag" v-if="userInfo.education">{{ userInfo.education }}</view>
				<view class="tag" v-if="userInfo.income">{{ userInfo.income }}</view>
			</view>
			
			<view class="divider"></view>
			
			<view class="section-title">关于我</view>
			<view class="bio-text">
				{{ userInfo.bio || '这个人很懒，什么都没写...' }}
			</view>
		</view>

		<!-- 3. 底部操作栏 -->
		<view class="bottom-bar">
			<view class="action-btn fav-btn" @click="toggleFav">
				<text class="icon">❤</text> 关注
			</view>
			<view class="action-btn chat-btn" @click="goChat">
				打招呼
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				uid: '',
				userInfo: {},
				photoList: [],
				navTop: 40
			}
		},
		onLoad(option) {
			// 获取系统状态栏高度，动态设置返回按钮位置
			let sys = uni.getSystemInfoSync();
			this.navTop = sys.statusBarHeight + 8;

			// 接收上个页面传来的 uid
			if (option.id) {
				this.uid = option.id;
				this.loadDetail();
			}
		},
		methods: {
			goBack() {
				uni.navigateBack();
			},
			async loadDetail() {
				uni.showLoading({ title: '加载中' });
				try {
					const res = await uniCloud.callFunction({
						name: 'get_user_detail',
						data: { target_uid: this.uid }
					});
					
					if (res.result.code === 0) {
						this.userInfo = res.result.data.info;
						// 处理相册：如果没有相册，数组为空
						this.photoList = this.userInfo.photos || [];
						
						// 记录访问
						this.recordVisit();
						
						// 处理城市显示（去掉省份）
						if (this.userInfo.city && this.userInfo.city.includes('-')) {
							this.userInfo.city = this.userInfo.city.split('-').pop();
						}
					} else {
						uni.showToast({ title: '用户不存在', icon: 'none' });
					}
				} catch (e) {
					console.error(e);
					uni.showToast({ title: '加载失败', icon: 'none' });
				} finally {
					uni.hideLoading();
				}
			},
			
			// 预览大图
			previewImage(index) {
				uni.previewImage({
					urls: this.photoList,
					current: index
				});
			},
			
			toggleFav() {
				uni.showToast({ title: '关注功能开发中', icon: 'none' });
			},
			
			goChat() {
				uni.showToast({ title: '聊天功能开发中', icon: 'none' });
			},
			
			async recordVisit() {
				const userInfo = uni.getStorageSync('userInfo');
				if (!userInfo || !userInfo._id || userInfo._id === this.uid) return;
				
				try {
					await uniCloud.callFunction({
						name: 'record_visit',
						data: { from_uid: userInfo._id, to_uid: this.uid }
					});
				} catch (e) {
					console.error('Record visit failed', e);
				}
			}
		}
	}
</script>

<style lang="scss">
/* 页面背景色 */
page { background-color: #f5f5f5; }

.container { padding-bottom: 80px; }

/* 返回按钮 */
.back-btn {
	position: fixed;
	left: 30rpx;
	z-index: 999;
	width: 70rpx;
	height: 70rpx;
	background: rgba(0,0,0,0.4);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	/* 增加一点毛玻璃效果 */
	backdrop-filter: blur(4px);
}

/* 轮播图样式 */
.swiper { width: 100%; height: 750rpx; } /* 正方形 */
.slide-image { width: 100%; height: 100%; }

/* 信息卡片 */
.info-card {
	background: #fff;
	border-radius: 20rpx 20rpx 0 0;
	margin-top: -30rpx; /* 稍微盖住一点图片，更有设计感 */
	position: relative;
	padding: 40rpx;
	min-height: 500rpx;
}

.header-row {
	display: flex;
	align-items: center;
	margin-bottom: 10rpx;
}

.nickname {
	font-size: 40rpx;
	font-weight: bold;
	color: #333;
	margin-right: 20rpx;
}

.gender-tag {
	font-size: 24rpx;
	padding: 4rpx 12rpx;
	border-radius: 20rpx;
	color: #fff;
}
.female { background-color: #ff6b81; }
.male { background-color: #54a0ff; }

.sub-info {
	color: #999;
	font-size: 28rpx;
	margin-bottom: 30rpx;
}

/* 标签墙 */
.tags-row {
	display: flex;
	flex-wrap: wrap;
	gap: 15rpx;
	margin-bottom: 40rpx;
}
.tag {
	background: #f0f2f5;
	color: #666;
	padding: 10rpx 24rpx;
	border-radius: 8rpx;
	font-size: 26rpx;
}

.divider {
	height: 1rpx;
	background: #eee;
	margin: 30rpx 0;
}

.section-title {
	font-size: 32rpx;
	font-weight: bold;
	margin-bottom: 20rpx;
}

.bio-text {
	color: #666;
	line-height: 1.6;
	font-size: 28rpx;
}

/* 底部栏 */
.bottom-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 100rpx;
	background: #fff;
	display: flex;
	align-items: center;
	padding: 0 30rpx;
	box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.05);
	box-sizing: border-box; 
}

.action-btn {
	height: 80rpx;
	border-radius: 40rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 30rpx;
	font-weight: bold;
}

.fav-btn {
	width: 250rpx;
	background: #f5f6fa;
	color: #333;
	margin-right: 20rpx;
}

.chat-btn {
	flex: 1;
	background: linear-gradient(90deg, #ff6b81, #ff4757);
	color: #fff;
}

.icon { margin-right: 10rpx; color: #ff4757; }
</style>
