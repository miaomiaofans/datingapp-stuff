'use strict';
const db = uniCloud.database();
const dbCmd = db.command; // 引入数据库操作符

exports.main = async (event, context) => {
	// 1. 获取前端传来的当前用户ID
	const { my_uid } = event;
	
	let excludedUids = [];
	
	// 2. 如果已登录，先查一下我已经看过（喜欢/不喜欢）了哪些人
	if (my_uid) {
		excludedUids.push(my_uid); // 首先把自己排除掉
		
		// 查询 interactions 表，找到发起人是我(from_uid == my_uid)的所有记录
		// 注意：实际项目中如果数据量巨大，这里需要优化，暂且先一次性查出来
		const interactionRes = await db.collection('interactions')
			.where({
				from_uid: my_uid
			})
			.field({
				to_uid: true // 只需要取对方的ID
			})
			.limit(1000) // 暂时限制查最近1000条记录
			.get();
			
		// 把查到的 ID 加入排除列表
		interactionRes.data.forEach(item => {
			if(item.to_uid){
				excludedUids.push(item.to_uid);
			}
		});
	}
	
	// 3. 查询用户列表（排除掉 excludedUids 里的 ID）
	const collection = db.collection('users');
	
	// 构建查询条件
	let whereCondition = {};
	if (excludedUids.length > 0) {
		whereCondition._id = dbCmd.nin(excludedUids); // nin 表示 "Not In" (不在...里面)
	}
	
	const res = await collection
		.where(whereCondition)
		.limit(10) // 每日/每次推荐 10 个
		.orderBy('last_login_date', 'desc') // 优先推荐最近登录活跃的用户
		.get();
	
	// 4. 格式化数据（保持之前的逻辑，处理图片和城市）
	let formattedData = res.data.map(item => {
		// 随机生成瀑布流高度
		let randomHeight = Math.floor(Math.random() * (500 - 350 + 1) + 350);
		
		// 处理封面图
		let coverImg = 'https://picsum.photos/300/400'; 
        if (item.photos && item.photos.length > 0) {
            coverImg = item.photos[0]; 
        } else if (item.avatar) {
            coverImg = item.avatar; 
        }

		// 处理城市显示（只显示由于"-"分割的最后一部分，如"杭州市"）
		let cityShow = '未知';
		if (item.city) {
			cityShow = item.city.split('-').pop(); 
		}

		return {
			"_id": item._id,
			"Cover": coverImg,
			"CoverHeight": randomHeight + 'rpx', // 瀑布流高度
			"CoverWidth": 300,
			
			"name": item.nickname || '神秘用户',
			"info": `${cityShow} ${item.age || 18}岁 ${item.height || 165}cm`,
			"desc": item.bio || '这个人很懒，什么都没写'
		}
	});
	
	return { code: 0, msg: "success", data: formattedData };
};