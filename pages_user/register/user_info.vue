<template>
	<view class="main">
		<nv :config="config"></nv>
		<van-divider hairline customStyle="width:90%;margin: 0 auto;margin-top:5%;" />
		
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
				
				<van-cell @click="field_radio_cell('gender')" title="性别" size="large" is-link>
					<view>{{ userInfo.gender || '请选择' }}</view>
				</van-cell>
				
				<van-cell @click="showDatePicker = true" title="年龄" size="large" is-link>
					<view>
						{{ userInfo.birthday ? getAge(userInfo.birthday) + ' 岁' : '请选择出生日期' }}
					</view>
				</van-cell>
				
				<van-cell @click="pick_cell('height')" title="身高" size="large" is-link>
					<view>{{ userInfo.height ? userInfo.height + ' cm' : '请选择' }}</view>
				</van-cell>
				
				<van-cell @click="field_radio_cell('education')" title="学历" size="large" is-link>
					<view>{{ userInfo.education || '请选择' }}</view>
				</van-cell>
				
				<van-cell @click="field_radio_cell('income')" title="年收入" size="large" is-link>
					<view>{{ userInfo.income || '请选择' }}</view>
				</van-cell>
				
				<van-cell @click="showAreaPicker = true" title="所在城市" size="large" is-link>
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
		
		<van-popup :show="showDatePicker" position="bottom" @close="showDatePicker = false">
			<van-datetime-picker type="date" :value="currentDate" :min-date="minDate" :max-date="maxDate" @confirm="onConfirmDate" @cancel="showDatePicker = false" />
		</van-popup>
		
		<van-popup :show="showAreaPicker" position="bottom" @close="showAreaPicker = false">
			<van-area :area-list="areaList" :columns-num="2" title="选择城市" @confirm="onConfirmArea" @cancel="showAreaPicker = false" />
		</van-popup>
	</view>
</template>

<script>
	import infoChange from "@/components/info-change/info-change.vue";
	import '../../static/css/public/style.css';
	import { areaList } from '../../common/area-data.js';
	
	export default {
		components: { infoChange },
		data() {
			return {
				loading: true,
				showDatePicker: false,
				showAreaPicker: false,
				areaList: areaList,
				
				currentDate: new Date('2000-01-01').getTime(),
				minDate: new Date('1970-01-01').getTime(),
				maxDate: new Date().getTime(),
				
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
					height: '', city: '', education: '', income: '', bio: ''
				},
				optData: { gender: [], education: [], income: [], height: [] }
			}
		},
		onLoad() {
			this.loadSysConfig();
			const cachedUser = uni.getStorageSync('userInfo');
			if (cachedUser) {
				this.userInfo = { ...this.userInfo, ...cachedUser };
				if (this.userInfo.birthday) {
					this.currentDate = new Date(this.userInfo.birthday).getTime();
				}
			}
		},
		methods: {
			getAge(birthdayStr) {
				if (!birthdayStr) return '';
				const birthDate = new Date(birthdayStr);
				const today = new Date();
				let age = today.getFullYear() - birthDate.getFullYear();
				const m = today.getMonth() - birthDate.getMonth();
				if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
					age--;
				}
				return age >= 0 ? age : 0;
			},
			
			onConfirmDate(event) {
				const timestamp = event.detail;
				const d = new Date(timestamp);
				const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
				this.userInfo.birthday = dateStr;
				this.showDatePicker = false;
			},
			
			onConfirmArea(event) {
				const values = event.detail.values;
				this.userInfo.city = `${values[0].name}-${values[1].name}`;
				this.showAreaPicker = false;
			},

			async loadSysConfig() {
				try {
					const res = await uniCloud.callFunction({ name: 'get_sys_config' });
					let config = {};
					if (res.result.code === 0 && res.result.data) {
						config = res.result.data;
					}
					const genderList = config.gender || ['男', '女'];
					const eduList = config.education || ['本科', '硕士'];
					const incomeList = config.income || ['10w+', '20w+'];
					this.optData.gender = genderList.map(item => ({label: item, value: item}));
					this.optData.education = eduList.map(item => ({label: item, value: item}));
					this.optData.income = incomeList.map(item => ({label: item, value: item}));
					const hMin = (config.height_range && config.height_range.min) || 150;
					const hMax = (config.height_range && config.height_range.max) || 200;
					this.optData.height = [];
					for (let i = hMin; i <= hMax; i++) {
						this.optData.height.push(i);
					}
				} catch (e) {
					console.error(e);
				} finally {
					this.loading = false;
				}
			},
			
			onChooseAvatar(e) { this.userInfo.avatar = e.detail.avatarUrl; },
			onNicknameChange(e) { this.userInfo.nickname = e.detail.value; },
			
			field_radio_cell(type) {
				if (type === 'birthday' || type === 'city') return; 
				
				let title = '';
				let typeMode = 'radio'; 
				this.options = [];
				switch(type) {
					case 'gender': title = '性别'; this.options = this.optData.gender; break;
					case 'education': title = '学历'; this.options = this.optData.education; break;
					case 'income': title = '年收入'; this.options = this.optData.income; break;
					case 'bio': 
						title = '个人简介'; typeMode = 'textarea'; 
						this.module.placeholder = '简单介绍一下自己...'; break;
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
				}
				this.$refs['infoChange'].showPop();
			},
			
			finish(data) {
				const key = data.type;
				let val = data.value;
				if (key === 'height') val = val.value;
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
						this.userInfo.age = this.getAge(this.userInfo.birthday);
						uni.setStorageSync('userInfo', this.userInfo);
						
						// --- 关键修改：手动标记刷新，然后返回 ---
						uni.showToast({ title: '保存成功', icon: 'success' });
						setTimeout(() => { 
							uni.navigateBack(); 
						}, 1500);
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