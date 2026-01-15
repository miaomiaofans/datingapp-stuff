<template>
	<view class="chat-container">
		<!-- 顶部导航 -->
		<view class="nav-bar">
			<view class="back-icon" @click="goBack">←</view>
			<view class="title">{{ friendName }}</view>
			<view class="right-placeholder"></view>
		</view>

		<!-- 聊天内容区域 -->
		<scroll-view class="chat-list" scroll-y :scroll-top="scrollTop" :scroll-with-animation="true">
			<view class="chat-item" v-for="(item, index) in msgList" :key="index">
				
				<!-- 对方发的消息 -->
				<view class="msg-row left-msg" v-if="item.from_uid !== myUid">
					<image :src="friendAvatar" class="avatar"></image>
					<view class="bubble left-bubble">
						{{ item.content }}
					</view>
				</view>

				<!-- 我发的消息 -->
				<view class="msg-row right-msg" v-else>
					<view class="bubble right-bubble">
						{{ item.content }}
					</view>
					<image :src="myAvatar" class="avatar"></image>
				</view>
				
			</view>
			<!-- 底部占位，防止被输入框遮挡 -->
			<view style="height: 120rpx;"></view>
		</scroll-view>

		<!-- 底部输入框 -->
		<view class="footer">
			<input 
				class="input-box" 
				v-model="myInput" 
				placeholder="说点什么..." 
				confirm-type="send"
				@confirm="sendMsg"
			/>
			<view class="send-btn" @click="sendMsg">发送</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				myUid: '',
				myAvatar: '',
				friendUid: '',
				friendName: '好友',
				friendAvatar: 'https://picsum.photos/200',
				
				msgList: [],
				myInput: '',
				scrollTop: 0,
				timer: null
			}
		},
		onLoad(option) {
			// 1. 获取用户信息
			const userInfo = uni.getStorageSync('userInfo');
			if (userInfo) {
				this.myUid = userInfo._id;
				this.myAvatar = userInfo.avatar || 'https://picsum.photos/200';
			}

			// 2. 获取对方信息
			if (option.friendUid) {
				this.friendUid = option.friendUid;
				this.friendName = option.friendName || '好友';
				this.friendAvatar = option.friendAvatar || 'https://picsum.photos/200';
			}

			// 3. 首次加载消息
			this.getMsgList();

			// 4. 开启轮询 (每3秒查一次)
			this.timer = setInterval(() => {
				this.getMsgList(true); // true 表示静默加载，不显示 loading
			}, 3000);
		},
		onUnload() {
			// 离开页面时清除定时器
			if (this.timer) {
				clearInterval(this.timer);
			}
		},
		methods: {
			goBack() {
				uni.navigateBack();
			},
			
			// 获取消息列表
			async getMsgList(isSilent = false) {
				if (!isSilent) {
					uni.showLoading({ title: '加载中...' });
				}
				
				try {
					const res = await uniCloud.callFunction({
						name: 'get_msg_list',
						data: {
							my_uid: this.myUid,
							friend_uid: this.friendUid
						}
					});
					
					if (res.result.code === 0) {
						const newMsgs = res.result.data;
						// 如果消息数量变了，说明有新消息，滚动到底部
						if (newMsgs.length > this.msgList.length) {
							this.msgList = newMsgs;
							this.scrollToBottom();
						}
					}
				} catch (e) {
					console.error(e);
				} finally {
					if (!isSilent) {
						uni.hideLoading();
					}
				}
			},

			// 发送消息
			async sendMsg() {
				if (!this.myInput.trim()) return;

				const content = this.myInput;
				this.myInput = ''; // 清空输入框

				// 1. 乐观更新：先在本地显示出来，让体验更流畅
				const tempMsg = {
					from_uid: this.myUid,
					content: content,
					create_date: Date.now()
				};
				this.msgList.push(tempMsg);
				this.scrollToBottom();

				// 2. 发送到云端
				try {
					await uniCloud.callFunction({
						name: 'send_msg',
						data: {
							from_uid: this.myUid,
							to_uid: this.friendUid,
							content: content
						}
					});
					// 发送成功后，不需要做特别处理，轮询会自动同步状态
				} catch (e) {
					uni.showToast({ title: '发送失败', icon: 'none' });
					// 实际应该移除那条临时消息或者显示感叹号
				}
			},

			scrollToBottom() {
				setTimeout(() => {
					this.scrollTop = 999999;
				}, 100);
			}
		}
	}
</script>

<style lang="scss">
	.chat-container {
		display: flex;
		flex-direction: column;
		height: 100vh;
		background-color: #f5f5f5;
	}

	.nav-bar {
		height: 88rpx;
		background: #fff;
		display: flex;
		align-items: center;
		padding: 0 30rpx;
		justify-content: space-between;
		position: sticky;
		top: 0;
		z-index: 999;
		box-shadow: 0 1px 5px rgba(0,0,0,0.05);
		/* 适配刘海屏 */
		padding-top: var(--status-bar-height);
		height: calc(88rpx + var(--status-bar-height));
	}
	
	.back-icon {
		font-size: 40rpx;
		padding: 10rpx;
	}
	
	.title {
		font-weight: bold;
		font-size: 32rpx;
	}
	
	.right-placeholder {
		width: 40rpx;
	}

	.chat-list {
		flex: 1;
		padding: 20rpx;
		box-sizing: border-box;
		overflow-y: scroll;
	}

	.msg-row {
		display: flex;
		margin-bottom: 30rpx;
		align-items: flex-start;
	}

	.left-msg {
		flex-direction: row;
	}

	.right-msg {
		flex-direction: row-reverse;
	}

	.avatar {
		width: 80rpx;
		height: 80rpx;
		border-radius: 10rpx;
		flex-shrink: 0;
	}

	.bubble {
		max-width: 60%;
		padding: 20rpx;
		border-radius: 10rpx;
		font-size: 30rpx;
		line-height: 1.5;
		position: relative;
		word-break: break-all;
	}

	.left-bubble {
		margin-left: 20rpx;
		background-color: #fff;
		color: #333;
	}

	.right-bubble {
		margin-right: 20rpx;
		background-color: #95ec69; /* 微信绿 */
		color: #000;
	}

	.footer {
		height: 100rpx;
		background: #f7f7f7;
		display: flex;
		align-items: center;
		padding: 0 20rpx;
		border-top: 1px solid #e5e5e5;
		/* 适配底部安全区 */
		padding-bottom: constant(safe-area-inset-bottom);
		padding-bottom: env(safe-area-inset-bottom);
	}

	.input-box {
		flex: 1;
		background: #fff;
		height: 70rpx;
		border-radius: 10rpx;
		padding: 0 20rpx;
		font-size: 30rpx;
	}

	.send-btn {
		margin-left: 20rpx;
		background: #07c160;
		color: #fff;
		padding: 10rpx 30rpx;
		border-radius: 10rpx;
		font-size: 28rpx;
	}
</style>
