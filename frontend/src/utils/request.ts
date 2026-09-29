import axios, {AxiosInstance, AxiosRequestConfig} from 'axios';
import {ElMessage, ElMessageBox} from 'element-plus';
import {Session} from '/@/utils/storage';
import qs from 'qs';
import {getApiBaseUrl} from "/@/utils/config";
import {handlerRedirectUrl} from "/@/utils/urlHandler";

const cancelToken = axios.CancelToken
const source = cancelToken.source()

// 配置新建一个 axios 实例
const service: AxiosInstance = axios.create({
	baseURL: getApiBaseUrl(),
	timeout: 50000,
	headers: {'Content-Type': 'application/json'},
	paramsSerializer: {
		serialize(params) {
			return qs.stringify(params, {allowDots: true});
		},
	},
});

// 添加请求拦截器
service.interceptors.request.use(
	(config: AxiosRequestConfig) => {
		// 在发送请求之前做些什么 token
		if (Session.get('token')) {
			config.headers!['token'] = `${Session.get('token')}`;
		}
		return config;
	},
	(error) => {
		// 对请求错误做些什么
		return Promise.reject(error);
	}
);

// 添加响应拦截器
service.interceptors.response.use(
	(response) => {
		// 对响应数据做点什么
		const res = response.data;
		if (res.code && res.code !== 0) {
			// `token` 过期或者账号已在别处登录
			if (res.code === 11000) {
				ElMessageBox.confirm('登录信息已失效，是否重新登录？', '提示', {
					confirmButtonText: '确认',
					cancelButtonText: '取消',
					type: 'warning',
				})
					.then(() => {
						Session.clear(); // 清除浏览器全部临时缓存
						window.location.href = handlerRedirectUrl() || '/'; // 去登录页
					})
					.catch(() => {
					});
			} else {
				ElMessage.error(res.msg || '接口错误！');
			}
			return Promise.reject(res);
		} else {
			return response.data;
		}
	},
	(error) => {
		const res = error?.response?.data;
		const msg = error?.msg || res?.msg || res?.message;
		if (error.message.indexOf('timeout') != -1) {
			ElMessage.error('网络超时');
		} else if (error.message == 'Network Error') {
			ElMessage.error('无法连接后端，请确认 backend 已启动（8100 端口）');
		} else if (msg) {
			ElMessage.error(msg);
		} else if (error.response?.statusText) {
			ElMessage.error(error.response.statusText);
		} else {
			ElMessage.error(error.message || '接口请求失败');
		}
		return Promise.reject(error?.msg ? error : res || error);
	}
);

// 导出 axios 实例
export default service;
