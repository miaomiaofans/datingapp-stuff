'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
	const collection = db.collection('users');
	const res = await collection.limit(20).orderBy('_id', 'desc').get();
	
	let formattedData = res.data.map(item => {
		let randomHeight = Math.floor(Math.random() * (500 - 350 + 1) + 350);
		
		// --- 核心修改：决定显示哪张图 ---
        // 逻辑：如果有相册且相册里有图，取第一张；否则取头像；否则取默认图
		let coverImg = 'https://picsum.photos/300/400';
        
        if (item.photos && item.photos.length > 0) {
            coverImg = item.photos[0];
        } else if (item.avatar) {
            coverImg = item.avatar;
        }
		// -----------------------------

		// 城市处理
		let cityShow = '未知';
		if (item.city) {
			cityShow = item.city.split('-').pop(); 
		}

		return {
			"_id": item._id,
			"Cover": coverImg,  // 使用我们刚才决定的封面图
			"CoverHeight": randomHeight + 'rpx',
			"CoverWidth": 300,
			
			"name": item.nickname || '神秘用户',
			"info": `${cityShow} ${item.age || 18}岁 ${item.height || 165}cm`,
			"desc": item.bio || '这个人很懒，什么都没写'
		}
	});
	
	return { code: 0, msg: "success", data: formattedData };
};