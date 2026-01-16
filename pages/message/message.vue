<template>
	<view class="main-no-color">
		<!-- 简单的顶部标题栏 (适配刘海屏) -->
		<view :style="{ paddingTop: statusBarHeight + 'px', background: '#fff', position: 'sticky', top: 0, zIndex: 999, boxShadow: '0 1px 5px rgba(0,0,0,0.05)' }">
			<view style="height: 44px; display: flex; align-items: center; justify-content: center; font-weight: bold;">
				消息列表
			</view>
		</view>

		<view v-if="login_flag">
			<view v-for="(item,index) in message_list" :key="index" style="margin-top: 1%;">
				<van-swipe-cell right-width="65" left-width="0">
					<van-cell-group>
						<view @click="to_chat_with(item)">
							<van-row>
								<van-col span="4">
									<image style='width: 15vw; height: 15vw; border-radius: 10rpx; margin: 2vw;' mode="aspectFill" :src='item.friend_avatar'>
									</image>
								</van-col>
								<van-col span="20">
									<van-row>
										<van-col span="15">
											<view class="font-yahei" style="padding: 1vw;font-weight: 600; margin-top: 2vw;">
												{{item.friend_name}}
											</view>
										</van-col>
										<van-col span="5">
											<view class="font-yahei" style="text-align: end;font-size: x-small;width: 30vw; margin-top: 3vw; color: #999;">
												{{item.match_time | DataFilter}}
											</view>
										</van-col>
									</van-row>
									<van-row>
										<van-col span="19">
											<view class="font-yahei" style="padding: 1vw; font-size: 3.5vw; color:#9a9292ef; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
												{{item.last_msg}}
											</view>
										</van-col>
										<van-col span="1">
											<view style="width: 15vw;text-align: end;" v-if="item.unread > 0">
												<van-tag round type="danger">{{item.unread}}</van-tag>
											</view>
										</van-col>
									</van-row>
								</van-col>
							</van-row>
						</view>
					</van-cell-group>
					<view slot="right">
						<van-button @click.stop="del(index)" type="danger" style="height: 100%;">解除</van-button>
					</view>
				</van-swipe-cell>
			</view>

			<!-- 空状态 -->
			<view v-if="message_list.length === 0" style="text-align: center; margin-top: 100rpx; color: #999;">
				<view>📭</view>
				<view>暂无匹配消息</view>
				<view style="font-size: 24rpx; margin-top: 10rpx;">去主页多滑滑吧~</view>
			</view>
		</view>

		<view v-else style="text-align: center; margin-top: 200rpx;">
			<view>请先登录查看消息</view>
			<van-button type="primary" size="small" @click="goLogin" style="margin-top: 20rpx;">去登录</van-button>
		</view>

	</view>
</template>

<script>
	export default {
		data() {
			return {
				login_flag: false,
				myUid: '',
				message_list: [],
				statusBarHeight: 20
			}
		},
		onLoad() {
			const sys = uni.getSystemInfoSync();
			this.statusBarHeight = sys.statusBarHeight;
		},
		onShow() {
			this.checkLogin();
		},
		onPullDownRefresh() {
			this.loadData();
		},
		filters: {
			DataFilter(val) {
				if(!val) return '';
				let date = new Date(val);
				let M = date.getMonth() + 1;
				let D = date.getDate();
				return M + "月" + D + "日";
			}
		},
		methods: {
			checkLogin() {
				const userInfo = uni.getStorageSync('userInfo');
				if (userInfo && userInfo._id) {
					this.login_flag = true;
					this.myUid = userInfo._id;
					this.loadData();
				} else {
					this.login_flag = false;
					this.message_list = [];
				}
			},
			async loadData() {
				uni.showLoading({ title: '加载中...' });
				try {
					const res = await uniCloud.callFunction({
						name: 'get_match_list',
						data: { my_uid: this.myUid }
					});
					
					uni.stopPullDownRefresh();
					uni.hideLoading();
					
					if (res.result.code === 0) {
						this.message_list = res.result.data;
					}
				} catch (e) {
					console.error(e);
					uni.stopPullDownRefresh();
					uni.hideLoading();
				}
			},
			to_chat_with(item) {
				uni.navigateTo({
					url: `/pages/message/chat?friendUid=${item.friend_uid}&friendName=${item.friend_name}&friendAvatar=${item.friend_avatar}`
				});
			},
			del(index) {
				// 暂时只做前端删除效果，后续可加解除匹配接口
				this.message_list.splice(index, 1);
				uni.showToast({ title: '已删除', icon: 'none' });
			},
			goLogin() {
				uni.switchTab({ url: '/pages/mine/mine' });
			}
		}
	}
</script>

<style>
	.font-yahei {
		font-family: "Microsoft YaHei";
	}
</style>
