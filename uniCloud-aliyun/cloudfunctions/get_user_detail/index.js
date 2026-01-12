'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
	const { target_uid } = event; // 目标用户ID
	
	if (!target_uid) return { code: -1, msg: '参数错误' };
	
	try {
		// 1. 查基本信息 + 相册
		// 注意：不要返回 openid！这是隐私！
		// 只返回公开可见的字段
		const userRes = await db.collection('users').doc(target_uid).field({
			'nickname': true,
			'avatar': true,
			'gender': true,
			'age': true,
			'height': true,
			'city': true,
			'education': true,
			'income': true,
			'bio': true,
			'photos': true,
			'birthday': true
		}).get();
		
		if (userRes.data.length === 0) {
			return { code: 404, msg: '用户不存在' };
		}
		
		let userInfo = userRes.data[0];
		
		// 2. 数据清洗
		// 如果相册为空，给个空数组
		userInfo.photos = userInfo.photos || [];
		
		return {
			code: 0,
			data: {
				info: userInfo
			}
		};
		
	} catch (e) {
		return { code: -1, msg: '系统错误: ' + e.message };
	}
};
