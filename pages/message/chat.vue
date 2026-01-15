<template>
	<view class="container">
		<!-- 顶部标题 -->
		<van-nav-bar
		  :title="friendName"
		  left-text="返回"
		  left-arrow
		  @click-left="onClickLeft"
		/>
		
		<view class="content">
			<image :src="friendAvatar" class="avatar"></image>
			<view class="name">{{ friendName }}</view>
			<view class="tips">
				🎉 你们已经匹配成功！
			</view>
			<view class="sub-tips">
				聊天功能正在紧急开发中...<br>
				敬请期待！
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				friendUid: '',
				friendName: '聊天',
				friendAvatar: ''
			}
		},
		onLoad(option) {
			if(option.friendUid){
				this.friendUid = option.friendUid;
				this.friendName = option.friendName || '好友';
				this.friendAvatar = option.friendAvatar || '';
			}
		},
		methods: {
			onClickLeft() {
				uni.navigateBack();
			}
		}
	}
</script>

<style>
	.container {
		background-color: #f5f5f5;
		min-height: 100vh;
	}
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 100rpx;
	}
	.avatar {
		width: 150rpx;
		height: 150rpx;
		border-radius: 50%;
		margin-bottom: 30rpx;
		border: 4rpx solid #fff;
		box-shadow: 0 4rpx 10rpx rgba(0,0,0,0.1);
	}
	.name {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 50rpx;
	}
	.tips {
		font-size: 32rpx;
		color: #ff4757;
		margin-bottom: 20rpx;
		font-weight: bold;
	}
	.sub-tips {
		font-size: 28rpx;
		color: #999;
		text-align: center;
		line-height: 1.6;
	}
</style>
