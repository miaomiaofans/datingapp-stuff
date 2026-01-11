'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
	const collection = db.collection('users');
	// 这里按 _id 倒序，保证你刚修改的（也就是最新注册的）能排在前面看到
	const res = await collection.limit(20).orderBy('_id', 'desc').get();
	
	let formattedData = res.data.map(item => {
		let randomHeight = Math.floor(Math.random() * (500 - 350 + 1) + 350);
		
		// --- 优化城市显示 ---
		let cityShow = '未知';
		if (item.city) {
			// 如果是 "江苏省-无锡市"，我们只取 "无锡市"
			// 如果没横杠，就原样显示
			cityShow = item.city.split('-').pop(); 
		}
		// ------------------

		return {
			"_id": item._id,
			"Cover": item.avatar || 'https://picsum.photos/300/400', 
			"CoverHeight": randomHeight + 'rpx',
			"CoverWidth": 300,
			
			"name": item.nickname || '神秘用户',
			// 使用处理后的 cityShow
			"info": `${cityShow} ${item.age || 18}岁 ${item.height || 165}cm`,
			"desc": item.bio || '这个人很懒，什么都没写'
		}
	});
	
	return { code: 0, msg: "success", data: formattedData };
};