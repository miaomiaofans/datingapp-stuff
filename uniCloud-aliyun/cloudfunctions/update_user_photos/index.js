'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
	const { openid, photos } = event;
	
	if (!openid) return { code: -1, msg: '缺少OpenID' };
	
	try {
		// 更新 users 表里的 photos 字段
		const res = await db.collection('users').where({ openid: openid }).update({
			photos: photos
		});
		
		return { code: 0, msg: '相册更新成功' };
	} catch (e) {
		return { code: -1, msg: '保存失败: ' + e.message };
	}
};