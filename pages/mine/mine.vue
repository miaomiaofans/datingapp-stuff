<template>
	<view class="main-no-color" style="background-color: #f7f8fa; min-height: 100vh;">
		<!-- 统一顶部栏 (白色风格) -->
		<view :style="{ paddingTop: statusBarHeight + 'px', background: '#fff', position: 'sticky', top: 0, zIndex: 999, boxShadow: '0 1px 5px rgba(0,0,0,0.05)' }">
			<view style="height: 44px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #333;">
				我的
			</view>
		</view>

		<van-toast id="van-toast"/>
		<login-popup ref="loginPopup" @change_login_state="changeState" @get_info="getInfo"></login-popup>
		
		<!-- 头部用户信息区域 (改为白色背景风格) -->
		<view class="user-header" style="background: #fff; padding: 40rpx 30rpx; display: flex; align-items: center; margin-bottom: 20rpx;">
			<view style="margin-right: 30rpx;">
				<van-image v-if="!login_flag" @click="empower" width="160rpx" height="160rpx" fit="cover"
					src="https://img.yzcdn.cn/vant/cat.jpeg" round />
				<van-image v-if="login_flag" @click="lookHead" width="160rpx" height="160rpx" fit="cover" :src="avatarUrl" round />
			</view>
			
			<view style="flex: 1;" @click="!login_flag ? empower() : null">
				<view v-if="!login_flag" class="div-column" style="color: #333;">
					<view style="font-size: 40rpx; font-weight: bold; margin-bottom: 10rpx;">点击登录/注册</view>
					<view style="font-size: 26rpx; color: #999;">登录后开启缘分之旅</view>
				</view>
				<view v-if="login_flag" class="div-column" style="color: #333;">
					<view style="font-size: 40rpx; font-weight: bold; margin-bottom: 10rpx;">{{nickName}}</view>
					<view style="font-size: 24rpx; color: #999; background: #f5f5f5; padding: 4rpx 16rpx; border-radius: 20rpx; display: inline-block;">
						查看个人主页 >
					</view>
				</view>
			</view>
		</view>
		
		<!-- 功能卡片区 -->
		<view style="padding: 0 30rpx;">
			<!-- 核心功能卡片 (改为清爽风格) -->
			<view style="background: #fff; border-radius: 20rpx; padding: 30rpx 0; margin-bottom: 20rpx; box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.02);">
				<van-grid direction="vertical" :column-num="2" :border="false">
					<van-grid-item use-slot @click="mine_info">
						<view style="display: flex; flex-direction: column; align-items: center;">
							<view style="width: 80rpx; height: 80rpx; background: #e3f2fd; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 16rpx;">
								<van-icon name="manager" color="#1976d2" size="40rpx" />
							</view>
							<view style="font-size: 28rpx; color: #333; font-weight: bold;">个人信息</view>
						</view>
					</van-grid-item>
					<van-grid-item use-slot @click="album">
						<view style="display: flex; flex-direction: column; align-items: center;">
							<view style="width: 80rpx; height: 80rpx; background: #fce4ec; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 16rpx;">
								<van-icon name="photo" color="#c2185b" size="40rpx" />
							</view>
							<view style="font-size: 28rpx; color: #333; font-weight: bold;">我的照片</view>
						</view>				
					</van-grid-item>
				</van-grid>
			</view>
			
			<!-- 列表菜单 -->
			<view style="background: #fff; border-radius: 20rpx; overflow: hidden; box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.02); margin-bottom: 50rpx;">
				<van-cell-group :border="false">
					<van-cell title="我的举报" size="large" icon="bulb-o" is-link></van-cell>
					<van-cell title="隐私设置" size="large" icon="eye-o" is-link></van-cell>
					<van-cell title="联系我们" size="large" icon="phone-o" is-link></van-cell>
					<van-cell title="加入群组" size="large" icon="friends-o" is-link></van-cell>
					<van-cell title="意见反馈" @click="feeback" size="large" icon="info-o" is-link></van-cell>
					<van-cell title="服务协议" @click="clause" size="large" icon="orders-o" is-link></van-cell>
				</van-cell-group>
			</view>	
		</view>
	</view>
</template>

<script>
	import loginPopup from '@/components/login-popup/login-popup.vue'
	import '../../static/css/public/style.css';
	import '../../static/css/icon/iconfont.css';
	import	'../../static/iconfont-weapp/iconfont-weapp-icon.css';
	
	export default {
		components: { loginPopup },
		data() {
			return {
				show: false,
				login_flag: false,
				nickName: '',
				avatarUrl: '',
				userInfo: '',
				statusBarHeight: 20
			}
		},
		onLoad() {
			const sys = uni.getSystemInfoSync();
			this.statusBarHeight = sys.statusBarHeight;
		},
		// 重点修改：把原来的 onLoad 换成了 onShow
		// 这样每次从“个人信息”页面返回时，都会重新读取最新的头像和昵称
		onShow() {
			this.refreshUserInfo();
		},
		methods: {
			refreshUserInfo() {
				const userInfo = uni.getStorageSync('userInfo');
				if (userInfo && (userInfo.nickname || userInfo.nick_name)) {
					this.userInfo = userInfo;
					this.login_flag = true;
					this.nickName = userInfo.nickname || userInfo.nick_name;
					this.avatarUrl = userInfo.avatar || userInfo.head;
				} else {
					this.login_flag = false;
				}
			},
			
			changeState(data){
				this.login_flag = data.login_flag;
				this.nickName = data.nickName;
				this.avatarUrl = data.avatarUrl;
			},
			getInfo(data){
				this.userInfo = data;
			},
			
			mine_info(){
				if(this.login_flag){
					// 修复：跳转到分包的具体路径
					uni.navigateTo({
						url: '/pages_user/register/user_info'
					})
				}else{
					this.hint();
				}
			},
			album(){
				if(this.login_flag){
					uni.navigateTo({
						url: '/pages/mine/album'
					})
				}else{
					this.hint();
				}
			},
			
			// ... 其他次要方法保持不变 ...
			clause(){ wx.navigateTo({ url: 'clause' }) },
			lookHead(){ wx.navigateTo({ url: 'headerPortrait?url='+ this.avatarUrl }) },
			feeback() { wx.navigateTo({ url: 'collaboration' }) },
			empower() { this.$refs['loginPopup'].popup_show(); },
			hint(){
				uni.showToast({
					icon:"none",
					title:"与爱情只差登录",
				})
			}
		}
	}
</script>

<style>
.head-img { width: 20%; height: 100%; }
.my-cell-group { height: 10%; }
</style>