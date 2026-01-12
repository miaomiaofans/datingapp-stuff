<template>
	<view class="main-no-color" style="background-color: #eaeaea; min-height: 100vh;">
		
		<!-- 简单的顶部标题栏 -->
		<view style="height: 44px; background: #fff; display: flex; align-items: center; justify-content: center; font-weight: bold; position: sticky; top: 0; z-index: 999;">
			主页
		</view>

		<view class='content'>
			<!-- 左边栏 -->
			<view class='left'>
				<block v-for="(item,index) in leftList" :key="index">
					<view style="height: auto;background-color: #FFFFFF;border-radius: 10rpx; margin-bottom: 20rpx; overflow: hidden;">
						<view class="image-container" @click="goDetail(item._id)">
							<!-- 只显示图片，去掉了遮罩 -->
							<image class='pic' mode="widthFix" :style='{height:item.CoverHeight}' :src='item.Cover'></image>
							
							<view class="image-font">
								<!-- 名字 -->
								<van-row style="font-weight: bold; font-size: 14px;">
									{{ item.name }}
								</van-row>
								<!-- 城市 年龄 身高 -->
								<van-row style="font-size: 12px; opacity: 0.9;">
									{{ item.info }}
								</van-row>
							</view>
						</view>
						
						<!-- 个人简介 -->
						<view class="div-row" style="padding: 10rpx; font-size: 12px; color: #666;">
							<view>
								{{ item.desc }}
							</view>
						</view>
					</view>		
				</block>
			</view>
			
			<!-- 右边栏 -->
			<view class='right'>
				<block v-for="(item,index) in rightList" :key="index">
					<view style="height: auto;background-color: #FFFFFF;border-radius: 10rpx; margin-bottom: 20rpx; overflow: hidden;">
						<view class="image-container" @click="goDetail(item._id)">
							<image class='pic' mode="widthFix" :style='{height:item.CoverHeight}' :src='item.Cover'></image>
							<view class="image-font">
								<van-row style="font-weight: bold; font-size: 14px;">
									{{ item.name }}
								</van-row>
								<van-row style="font-size: 12px; opacity: 0.9;">
									{{ item.info }}
								</van-row>
							</view>
						</view>
						<view class="div-row" style="padding: 10rpx; font-size: 12px; color: #666;">
							<view>
								{{ item.desc }}
							</view>
						</view>
					</view>			
				</block>
			</view>
		</view>
	</view>
</template>

<script>
	import '../../static/css/public/style.css';
	
	export default {
		data() {
			return {
				// 左右两栏的数据列表
				leftList: [],
				rightList: [],
				leftHeightTotal: 0,
				rightHeightTotal: 0
			}
		},
		onLoad() {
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
				uni.showLoading({ title: '加载中...' });
				
				uniCloud.callFunction({
					name: 'get_home_list',
					data: {},
					success: (res) => {
						console.log('云函数返回:', res);
						if (res.result.code === 0) {
							this.distributeData(res.result.data);
						} else {
							uni.showToast({ title: '加载失败', icon: 'none' });
						}
					},
					fail: (err) => {
						console.error('云函数调用失败:', err);
						uni.showToast({ title: '网络错误', icon: 'none' });
					},
					complete: () => {
						uni.hideLoading();
					}
				});
			},
			
			distributeData(list) {
				let left = [];
				let right = [];
				let lH = 0;
				let rH = 0;
				
				list.forEach(item => {
					let heightVal = parseInt(item.CoverHeight);
					if (lH <= rH) {
						left.push(item);
						lH += heightVal;
					} else {
						right.push(item);
						rH += heightVal;
					}
				});
				this.leftList = left;
				this.rightList = right;
			}
		}
	}
</script>

<style>
/* 这里可以微调一下样式，让它更清爽 */
.image-container {
    position: relative;
    width: 100%;
}
.image-font {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    /* 加个渐变背景，防止文字看不清 */
    background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
    color: #fff;
    padding: 20rpx 10rpx;
    box-sizing: border-box;
}
.pic {
    width: 100%;
    display: block;
}
</style>