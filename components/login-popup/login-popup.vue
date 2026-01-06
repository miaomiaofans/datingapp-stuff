<template>
	<van-popup :show="show" :round="true"  @click-overlay="closeEmpowerPopup"
		custom-style="width:60%;height:25%;display:flex;align-items:center;justify-content: center;font-size:20px">
		<view style="width: 90%; height: 90%;">
			<view style="top: -1;text-align: right;">
				<van-icon @click="closeEmpowerPopup" name="close" />
			</view>
			<view style="margin: 0 auto;text-align: center;margin-bottom:5%;">登录或注册</view>
			<!-- 获取用户手机号 -->
			<!-- 				<button type="primary" class="btn" open-type="getPhoneNumber"  @getPhoneNumber="getUserInfo" ><van-icon name="wechat"/>微信快速登录</button>
	-->
			<button type="primary" open-type="getUserProfile" class="btn" @tap="getUserProfile">
				<van-icon name="wechat" />微信快速登录
			</button>
			<view class="div-row" style="margin-top: 15%;">
				<van-checkbox :value="checked" shape="square" @change="onChange">
				</van-checkbox>
				<view class="div-row" style="font-size: small;">我同意遵守<a url="clause">《会员服务协议》</a></view>
			</view>
		</view>
	</van-popup>
</template>
<script>
	import Toast from '../../wxcomponents/vant/dist/toast/toast.js'
	// import axios from "../../common/util/axios.js"; // 删掉这个，不需要了
	import '../../static/css/public/style.css';
	import '../../static/css/icon/iconfont.css';
	
	export default{
		name:'login-popup',
		data(){
			return{
				show:false,
				message:'',
				checked:false
			}
		},
		methods:{
			onChange(event) {
			    this.checked = event.detail;
			},
			popup_show(){
				this.show = true;
			},
			closeEmpowerPopup(){
				this.show = false;
			},
			
			// 点击“微信快速登录”按钮触发
			getUserProfile() {
				if(!this.checked){
					Toast("请先阅读并同意协议");
					return false;
				}
				
				let that = this;
				
				// 1. 获取用户信息 (头像、昵称)
				// 注意：微信基础库 2.27.1 版本后，getUserProfile 不再返回真实头像昵称，只能拿到灰头像和“微信用户”。
				// 但为了兼容旧流程，我们先保留这个调用，后面我会教你最新的“头像昵称填写”方案。
				wx.getUserProfile({
					desc: "完善用户资料",
					success: function(res) {
						console.log('获取到的微信信息:', res.userInfo);
						that.doUniCloudLogin(res.userInfo);
					},
					fail: (res) => {
						Toast("需要授权,才能完成注册/登录");
					}
				})
			},
			
			// 2. 执行云端登录
			doUniCloudLogin(wxUserProfile) {
				let that = this;
				
				uni.showLoading({ title: '登录中...' });
				
				// 获取 code
				uni.login({
					provider: 'weixin',
					success: (loginRes) => {
						console.log('拿到的 code:', loginRes.code);
						
						// 调用云函数
						uniCloud.callFunction({
							name: 'user_login',
							data: {
								code: loginRes.code,
								userProfile: wxUserProfile
							},
							success: (res) => {
								console.log('云端登录返回:', res);
								uni.hideLoading();
								
								if (res.result.code === 0) {
									const userInfo = res.result.userInfo;
									
									// 登录成功！
									// 1. 保存到本地缓存
									uni.setStorageSync('userInfo', userInfo);
									uni.setStorageSync('uni_id_token', res.result.token);
									
									// 2. 通知父组件 (mine.vue) 更新界面
									that.$emit("change_login_state", {
										login_flag: true,
										nickName: userInfo.nickname || '微信用户',
										avatarUrl: userInfo.avatar || 'https://picsum.photos/200'
									});
									that.$emit("get_info", userInfo);
									
									// 3. 关闭弹窗
									that.closeEmpowerPopup();
									Toast.success('登录成功');
									
								} else {
									Toast.fail(res.result.msg || '登录失败');
								}
							},
							fail: (err) => {
								uni.hideLoading();
								console.error('云函数报错:', err);
								Toast.fail('网络错误');
							}
						});
					},
					fail: (err) => {
						uni.hideLoading();
						Toast.fail('无法获取登录凭证');
					}
				});
			}
		}
	}
</script>
<style>
</style>
