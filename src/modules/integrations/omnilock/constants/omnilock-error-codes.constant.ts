export const OMNILOCK_ERROR_CODES = {
  '0': {
    errcode: 0,
    errmsg: 'none error message or means yes',
    description: '表示成功或是',
    i18n: 'Success, none error message received',
  },
  '1': {
    errcode: 1,
    errmsg: 'failed or means no',
    description: '表示失败或否',
    i18n: 'Operation failed',
  },
  '10000': {
    errcode: 10000,
    errmsg: 'invalid client_id',
    description: 'client_id不存在',
    i18n: 'client_id does not exist',
  },
  '10001': {
    errcode: 10001,
    errmsg: 'invalid client_id',
    description: 'client_id不存在',
    i18n: 'Invalid client, client_id or client_secret error',
  },
  '10002': {
    errcode: 10002,
    errmsg: 'invalid code',
    i18n: 'Invalid code or code has expired',
  },
  '10003': {
    errcode: 10003,
    errmsg: 'invalid token',
    i18n: 'token does not exist',
  },
  '10004': {
    errcode: 10004,
    errmsg: 'invalid grant',
    i18n: 'Token without authorization, token expired or revoked authorization',
  },
  '10005': {
    errcode: 10005,
    errmsg: ' invalid grant_scope',
    i18n: 'token authority is out of range',
  },
  '10006': {
    errcode: 10006,
    errmsg: 'invalid username',
    i18n: 'Unapproved app, can only be authorized by specific test account',
  },
  '10007': {
    errcode: 10007,
    errmsg: 'invalid account',
    i18n: 'username or password error',
  },
  '10008': {
    errcode: 10008,
    errmsg: 'invalid redirect_uri',
    i18n: 'redirect_uri is invalid and must be consistent with the application information',
  },
  '10009': {
    errcode: 10009,
    errmsg: 'unsupported response_type',
    i18n: 'The requested response_type type is not supported',
  },
  '10010': {
    errcode: 10010,
    errmsg: 'unsupported grant_type',
    i18n: 'The requested grant_type type is not supported',
  },
  '10011': {
    errcode: 10011,
    errmsg: 'invalid refresh_token',
    i18n: 'refresh_token invalid',
  },
  '20000': {
    errcode: 20000,
    errmsg: 'invalid openid;',
    i18n: 'openid invalid',
  },
  '20001': {
    errcode: 20001,
    errmsg: 'not lock user;',
    i18n: 'User is not the key owner of the lock',
  },
  '20002': {
    errcode: 20002,
    errmsg: 'not lock admin;',
    i18n: 'is not a lock manager',
  },
  '20003': {
    errcode: 20003,
    errmsg: 'invalid key;',
    i18n: 'Correspondence relationship between key id and lock id and user',
  },
  '20004': {
    errcode: 20004,
    errmsg: 'not exists key;',
    i18n: 'The key does not exist',
  },
  '20005': {
    errcode: 20005,
    errmsg: 'backupkey password error;',
    i18n: 'The password for the backup key is incorrect',
  },
  '20006': {
    errcode: 20006,
    errmsg: 'not exists receiver;',
    i18n: 'The receiver does not exist',
  },
  '20007': {
    errcode: 20007,
    errmsg: 'invalid keyboardPwdVersion;',
    i18n: 'Invalid keyboard password version, valid values: 1, 2, 3, 4',
  },
  '20008': {
    errcode: 20008,
    errmsg: 'invalid lockname;',
    i18n: 'Invalid lock name',
  },
  '20009': {
    errcode: 20009,
    errmsg: 'invalid lockid',
    description: 'Invalid lock id',
    i18n: 'Invalid lock id',
  },
  '30001': {
    errcode: 30001,
    errmsg: 'Do not have permission;',
    i18n: 'There is no permission for this interface',
  },
  '30002': {
    errcode: 30002,
    errmsg: 'invalid registered username;',
    i18n: 'Username can only contain numbers and letters',
  },
  '30003': {
    errcode: 30003,
    errmsg: 'existing registered users;',
    i18n: 'user already exists',
  },
  '30004': {
    errcode: 30004,
    errmsg: 'invalid userid to delete;',
    i18n: 'The userid of the user to delete is illegal',
  },
  '30005': {
    errcode: 30005,
    errmsg: 'not the user of custom app;',
    i18n: 'user who is not a custom app',
  },
  '40002': {
    errcode: 40002,
    errmsg: 'invalid username',
    description: 'Username can only contain numbers and letters',
  },
  '80000': {
    errcode: 80000,
    errmsg: 'date must be current time;',
    i18n: 'Request time must be within five minutes before and after the current time',
  },
  '80002': {
    errcode: 80002,
    errmsg: 'invalid json format;',
    i18n: 'The JSON format is incorrect',
  },
  '90000': {
    errcode: 90000,
    errmsg: 'internal server error;',
    i18n: 'System internal error',
  },
  '-1': {
    errcode: -1,
    errmsg: 'operation failure or means no',
    description: 'Gateway Exception',
  },
  '-3': {
    errcode: -3,
    errmsg: 'Invalid Parameter.',
    description: '密码信息或密钥参数异常，解密失败！',
  },
  '-1002': {
    errcode: -1002,
    errmsg: 'Invalid User Name.',
    description: '用户不存在。',
  },
  '-1021': {
    errcode: -1021,
    errmsg: 'This IC Card does not exist.',
    description: '该IC卡已不存在',
  },
  '-2009': {
    errcode: -2009,
    errmsg: 'Invalid Password.',
    description: '密码信息有误。',
  },
  '-2012': {
    errcode: -2012,
    errmsg: 'The Lock is not connected to any Gateway.',
    description: '锁附近没有可用的网关 。',
  },
  '-2018': {
    errcode: -2018,
    errmsg: 'Permission Denied.',
    description: '没有权限。',
  },
  '-3002': {
    errcode: -3002,
    errmsg: 'The gateway is offline. Please check and try again.',
    description: '网关离线，请检查后再试。',
  },
  '-3006': {
    errcode: -3006,
    errmsg:
      'Invalid Passcode. Passcode should be between 6 - 9 Digits in length.',
    description: '密码长度非法，必需为6-9位。',
  },
  '-3007': {
    errcode: -3007,
    errmsg: 'The same passcode already exists. Please use another one.',
    description: '已存在相同的密码，请更换。',
  },
  '-3009': {
    errcode: -3009,
    errmsg:
      'There is NO SPACE to store Customized Passcodes. Please Delete Un-Used Customized Passcodes and try again.',
    description: '自定义密码空间已满，请删除无用密码后再试。',
  },
  '-3011': {
    errcode: -3011,
    errmsg: "Don't transfer to yourself.",
    description: '不能转移给自己。',
  },
  '-4043': {
    errcode: -4043,
    errmsg: 'The function is not supported for this lock.',
    description: '此锁不支持该操作。',
  },
  '-3003': {
    errcode: -3003,
    errmsg: 'Gateway is busy, please try later',
    description: 'Gateway Exception',
  },
  '-2019': {
    errcode: -2019,
    errmsg: 'You cannot send an eKey to Yourself.',
    description: '不能给自己的账号发送钥匙。',
  },
  '-7000': {
    errcode: -7000,
    errmsg: 'Invalid lock data.',
    description: 'Gateway Exception',
  },
  '-3008': {
    errcode: -3008,
    errmsg: 'password not exists',
    description: 'Gateway Exception',
  },
  '-4037': {
    errcode: -4037,
    errmsg: 'invalid gateway id',
    description: 'No such Gateway exists',
  },
};
