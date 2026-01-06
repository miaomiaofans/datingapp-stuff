'use strict';
const db = uniCloud.database()

exports.main = async (event, context) => {
	const { code, userProfile } = event
	
	// ============================================================
	// 请在这里填入你之前申请到的测试号信息！！！
	// ============================================================
	const APPID = 'wxe219235a22c86c04' 
	const SECRET = 'e8e0737e8618b8afd7d3dd1022bb1218'
	// ============================================================
	
	console.log('开始处理登录，code:', code);

	// 1. 手动发请求给微信服务器，用 code 换取 openid
	// 这是一个标准的 HTTP 请求，就像你在浏览器输网址一样
	const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${APPID}&secret=${SECRET}&js_code=${code}&grant_type=authorization_code`
	
	const res = await uniCloud.httpclient.request(url, {
		dataType: 'json'
	})
	
	console.log('微信服务器返回:', res.data);
	
	if (res.data.errcode) {
		// 如果微信那边报错了（比如 AppID 填错了）
		return {
			code: -1,
			msg: '微信登录失败: ' + res.data.errmsg
		}
	}
	
	const openid = res.data.openid
	
	// 2. 拿着 openid 去我们的 users 表里查，看是不是老用户
	const collection = db.collection('users')
	const userRecord = await collection.where({ openid: openid }).get()
	
	let userInfo = null
	
	if (userRecord.data.length > 0) {
		// --- 情况 A：是老用户 ---
		userInfo = userRecord.data[0]
		console.log('发现老用户:', userInfo.nickname);
		
		// 顺便更新一下他的头像昵称（如果前端传了的话）
		// 注意：现在的微信只能拿到“微信用户”和灰头像，但也没关系，先存着
		if (userProfile) {
			await collection.doc(userInfo._id).update({
				nickname: userProfile.nickName,
				avatar: userProfile.avatarUrl,
				// 记录最后登录时间
				last_login_date: new Date().getTime()
			})
			// 更新返回给前端的数据
			userInfo.nickname = userProfile.nickName
			userInfo.avatar = userProfile.avatarUrl
		}
	} else {
		// --- 情况 B：是新用户 (注册) ---
		console.log('新用户注册...');
		const newUser = {
			openid: openid,
			// 如果前端没传名字，就默认叫“新用户”
			nickname: (userProfile && userProfile.nickName) || '微信用户',
			avatar: (userProfile && userProfile.avatarUrl) || 'https://picsum.photos/200',
			gender: (userProfile && userProfile.gender === 1) ? '男' : '女',
			city: (userProfile && userProfile.city) || '',
			register_date: new Date().getTime(),
			// 加上一些默认简介
			bio: '这个人很懒，什么都没写',
			age: 18,
			height: 170
		}
		
		// 写入数据库
		const addRes = await collection.add(newUser)
		userInfo = { ...newUser, _id: addRes.id }
	}
	
	// 3. 返回结果给前端
	return {
		code: 0,
		msg: '登录成功',
		userInfo: userInfo,
		token: 'fake-token-simple-mode' // 简单模式，先不管 token 验证
	}
};