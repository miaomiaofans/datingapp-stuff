<template>
	<view class="container">
		<!-- 状态栏占位 -->
		<view :style="{ height: statusBarHeight + 'px', width: '100%', background: '#fff' }"></view>
		
		<van-tabs :active="activeTab" @change="onTabChange" color="#ff4757" sticky :offset-top="statusBarHeight">
			<van-tab title="谁喜欢我">
				<view class="user-list" v-if="likedMeList.length > 0">
					<view class="user-item" v-for="(item, index) in likedMeList" :key="index" @click="goDetail(item._id)">
						<image class="avatar" :src="item.avatar || '/static/img/mine/default_avatar.png'" mode="aspectFill"></image>
						<view class="info">
							<view class="name-row">
								<text class="nickname">{{ item.nickname || '神秘用户' }}</text>
								<text class="gender-tag" :class="item.gender === '女' ? 'female' : 'male'">
									{{ item.gender === '女' ? '♀' : '♂' }} {{ item.age }}
								</text>
							</view>
							<view class="sub-info">
								<text class="city">{{ item.city }}</text>
								<text class="time">{{ formatTime(item.create_date) }}</text>
							</view>
						</view>
						<view class="action">
							<van-icon name="arrow" color="#ccc" />
						</view>
					</view>
				</view>
				<van-empty v-else description="暂时还没人偷偷喜欢你，去多活跃一下吧~" />
			</van-tab>
			
			<van-tab title="最近来访">
				<view class="user-list" v-if="visitList.length > 0">
					<view class="user-item" v-for="(item, index) in visitList" :key="index" @click="goDetail(item._id)">
						<image class="avatar" :src="item.avatar || '/static/img/mine/default_avatar.png'" mode="aspectFill"></image>
						<view class="info">
							<view class="name-row">
								<text class="nickname">{{ item.nickname || '神秘用户' }}</text>
								<text class="gender-tag" :class="item.gender === '女' ? 'female' : 'male'">
									{{ item.gender === '女' ? '♀' : '♂' }} {{ item.age }}
								</text>
							</view>
							<view class="sub-info">
								<text class="city">{{ item.city }}</text>
								<text class="time">{{ formatTime(item.update_date) }}</text>
							</view>
						</view>
						<view class="action">
							<van-icon name="arrow" color="#ccc" />
						</view>
					</view>
				</view>
				<van-empty v-else description="最近没人来看过你，完善资料增加曝光率！" />
			</van-tab>

			<van-tab title="我看过谁">
				<view class="user-list" v-if="myVisitList.length > 0">
					<view class="user-item" v-for="(item, index) in myVisitList" :key="index" @click="goDetail(item._id)">
						<image class="avatar" :src="item.avatar || '/static/img/mine/default_avatar.png'" mode="aspectFill"></image>
						<view class="info">
							<view class="name-row">
								<text class="nickname">{{ item.nickname || '神秘用户' }}</text>
								<text class="gender-tag" :class="item.gender === '女' ? 'female' : 'male'">
									{{ item.gender === '女' ? '♀' : '♂' }} {{ item.age }}
								</text>
							</view>
							<view class="sub-info">
								<text class="city">{{ item.city }}</text>
								<text class="time">{{ formatTime(item.update_date) }}</text>
							</view>
						</view>
						<view class="action">
							<van-icon name="arrow" color="#ccc" />
						</view>
					</view>
				</view>
				<van-empty v-else description="你还没有看过任何人哦，去首页逛逛吧！" />
			</van-tab>
		</van-tabs>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				activeTab: 0,
				myUid: '',
				likedMeList: [],
				visitList: [],
				myVisitList: [],
				isLoading: false,
				statusBarHeight: 20
			}
		},
		onLoad() {
			const sys = uni.getSystemInfoSync();
			this.statusBarHeight = sys.statusBarHeight;
		},
		onShow() {
			const userInfo = uni.getStorageSync('userInfo');
			if (userInfo) {
				this.myUid = userInfo._id;
				this.loadData();
			} else {
				uni.showToast({ title: '请先登录', icon: 'none' });
			}
		},
		methods: {
			onTabChange(event) {
				this.activeTab = event.detail.index;
				this.loadData();
			},
			loadData() {
				if (this.activeTab === 0) {
					this.getLikedMeList();
				} else if (this.activeTab === 1) {
					this.getVisitList();
				} else {
					this.getMyVisitList();
				}
			},
			async getLikedMeList() {
				if(this.isLoading) return;
				this.isLoading = true;
				try {
					const res = await uniCloud.callFunction({
						name: 'get_liked_me_list',
						data: { my_uid: this.myUid }
					});
					if (res.result.code === 0) {
						this.likedMeList = res.result.data;
					}
				} catch (e) {
					console.error(e);
				} finally {
					this.isLoading = false;
				}
			},
			async getVisitList() {
				if(this.isLoading) return;
				this.isLoading = true;
				try {
					const res = await uniCloud.callFunction({
						name: 'get_visit_list',
						data: { my_uid: this.myUid }
					});
					if (res.result.code === 0) {
						this.visitList = res.result.data;
					}
				} catch (e) {
					console.error(e);
				} finally {
					this.isLoading = false;
				}
			},
			async getMyVisitList() {
				if(this.isLoading) return;
				this.isLoading = true;
				try {
					const res = await uniCloud.callFunction({
						name: 'get_my_visit_list',
						data: { my_uid: this.myUid }
					});
					if (res.result.code === 0) {
						this.myVisitList = res.result.data;
					}
				} catch (e) {
					console.error(e);
				} finally {
					this.isLoading = false;
				}
			},
			goDetail(uid) {
				uni.navigateTo({
					url: '/pages/home/detail?id=' + uid
				});
			},
			formatTime(timestamp) {
				if (!timestamp) return '';
				const date = new Date(timestamp);
				const now = new Date();
				const diff = now - date;
				
				if (diff < 60000) {
					return '刚刚';
				} else if (diff < 3600000) {
					return Math.floor(diff / 60000) + '分钟前';
				} else if (diff < 86400000) {
					return Math.floor(diff / 3600000) + '小时前';
				} else {
					return Math.floor(diff / 86400000) + '天前';
				}
			}
		}
	}
</script>

<style lang="scss">
	page { background-color: #f7f8fa; }
	
	.user-list {
		padding: 20rpx;
	}
	
	.user-item {
		background: #fff;
		border-radius: 16rpx;
		padding: 20rpx;
		display: flex;
		align-items: center;
		margin-bottom: 20rpx;
	}
	
	.avatar {
		width: 100rpx;
		height: 100rpx;
		border-radius: 50%;
		margin-right: 20rpx;
	}
	
	.info {
		flex: 1;
	}
	
	.name-row {
		display: flex;
		align-items: center;
		margin-bottom: 10rpx;
	}
	
	.nickname {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-right: 15rpx;
	}
	
	.gender-tag {
		font-size: 20rpx;
		padding: 2rpx 10rpx;
		border-radius: 10rpx;
		color: #fff;
	}
	.female { background-color: #ff6b81; }
	.male { background-color: #54a0ff; }
	
	.sub-info {
		display: flex;
		justify-content: space-between;
		font-size: 24rpx;
		color: #999;
	}
</style>
