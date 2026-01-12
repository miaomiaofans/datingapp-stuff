<template>
	<view class="main">
		<nv :config="config"></nv>
		<van-toast id="van-toast"/>
		<login-popup ref="loginPopup" @change_login_state="changeState" @get_info="getInfo"></login-popup>
		
		<van-divider hairline customStyle="width:90%;margin: 0 auto;" />
		
		<view class="div-row" style="width: 90%;margin: 0 auto;padding: 5%;">
			<view style="padding-left: 1%; padding-right: 5%;">
				<!-- 未登录时显示默认猫咪 -->
				<van-image v-if="!login_flag" @click="empower" width="20vw" height="20vw" fit="cover"
					src="https://img.yzcdn.cn/vant/cat.jpeg" round />
				<!-- 登录后显示用户头像 -->
				<van-image v-if="login_flag" @click="lookHead" width="20vw" height="20vw" fit="cover" :src="avatarUrl" round />
			</view>
			
			<view style="display: flex;text-align: left;align-items: center;">
				<view v-if="!login_flag" class="div-column" style="color: #FFFFFF;">
					<view style="font-size: x-large;">未登录/注册</view>
					<view style="font-size: medium;">点击头像可登录/注册</view>
				</view>
				<view v-if="login_flag" class="div-column" style="color: #FFFFFF;">
					<view style="font-size:large;">{{nickName}}</view>
				</view>
			</view>
		</view>
		
		<view style="height: 80%;width: 100%;background-color: #FFFFFF;border-radius: 50rpx 50rpx 0 0">
			<view style="margin-top: 10%;">
				<view style="width: 90%;margin: 0 auto;border-radius: 20rpx;background-image: linear-gradient(270deg,#cec2c2,RGB(103, 220, 225), RGB(122, 120, 255));box-shadow:0 0 9px 3px #999;">
					<van-grid direction="horizontal" :column-num="2">
						<van-grid-item use-slot @click="mine_info">
							<view style="display: flex;flex-direction: row;">
								<i class="t-icon gerenxinxi1"></i>
								<view style="display: flex;align-items: center;color: #FFFFFF;font-weight:800;font-family:'SimSun',Times,serif;">个人信息</view>
							</view>
						</van-grid-item>
						<van-grid-item use-slot  @click="album">
							<view style="display: flex;flex-direction: row;">
								<i class="t-icon shangchuantupian"></i>
								<view style="display: flex;align-items: center;color: #FFFFFF;font-weight:800;font-family:'SimSun',Times,serif;">我的照片</view>
							</view>				
						</van-grid-item>
					</van-grid>
				</view>
				
				<view style="margin-top: 5%;">
					<van-cell-group >
						<van-cell title="我的举报" size="large" icon="bulb-o" is-link></van-cell>
						<van-cell title="隐私设置" size="large" icon="eye-o" is-link></van-cell>
					</van-cell-group>
					<van-cell-group>
						<van-cell title="联系我们" size="large" icon="phone-o" is-link></van-cell>
						<van-cell title="加入群组" size="large" icon="friends-o" is-link></van-cell>
						<van-cell title="意见反馈" @click="feeback" size="large" icon="info-o" is-link></van-cell>
						<van-cell title="服务协议" @click="clause" size="large" icon="orders-o" is-link></van-cell>
					</van-cell-group>
				</view>	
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
				config: {
					title: '我的',
					bgColor: 'linear-gradient(90deg, RGB(122, 120, 255), RGB(103, 220, 225))',
					color: '#ffffff',
					hideback: true,		
				},
				login_flag: false,
				nickName: '',
				avatarUrl: '',
				userInfo: ''
			}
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