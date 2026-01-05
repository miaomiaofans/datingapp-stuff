'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
	// 1. 获取 users 表的引用
	const collection = db.collection('users');
	
	// 2. 查询数据（限制 20 条，按 _id 倒序排列，这样新加的人会在前面）
	const res = await collection.limit(20).orderBy('_id', 'desc').get();
	
	console.log('查询到的数据:', res.data); // 这行日志会在云端控制台显示，方便调试

	// 3. 数据格式转换：把数据库字段转成前端 home.vue 需要的字段
	// 这一步非常重要，因为前端现在的代码写死了要读 'Cover', 'CoverHeight' 等字段
	let formattedData = res.data.map(item => {
		// 随机生成一个高度 (350 - 500) 模拟瀑布流
		let randomHeight = Math.floor(Math.random() * (500 - 350 + 1) + 350);
		
		return {
			"_id": item._id,
			// 如果没头像，给个默认图
			"Cover": item.avatar || 'https://picsum.photos/300/400', 
			"CoverHeight": randomHeight + 'rpx', // 注意：前端这里用了字符串加rpx
			"CoverWidth": 300,
			
			// 组合展示信息
			"name": item.nickname || '神秘用户',
			"info": `${item.city || '未知'} ${item.age || 18}岁 ${item.height || 165}cm`,
			"desc": item.bio || '这个人很懒，什么都没写'
		}
	});
	
	// 4. 返回成功结果
	return {
		code: 0,
		msg: "success",
		data: formattedData
	};
};