// The frontend mirrors the Rust public input contract; server validation remains authoritative.
const count=value=>Array.from(value).length;
export function validateAuth(mode,username,password){
  const name=String(username??'').trim(), pass=String(password??'');
  if(!/^[A-Za-z0-9_\u4e00-\u9fff]{2,24}$/u.test(name))return '用户名为 2 至 24 位汉字、字母、数字或下划线';
  if(!pass||count(pass)>128)return '请输入 1 至 128 位密码';
  if(mode==='register'&&(count(pass)<8||!pass.trim()))return '密码至少 8 位，不能全为空格';
  return '';
}
export function validatePasswordChange(current,next){
  if(!current||count(current)>128)return '请填写 1 至 128 位原密码';
  if(count(next)<8||count(next)>128||!next.trim())return '新密码为 8 至 128 位，不能全为空格';
  if(current===next)return '新密码不能与原密码相同';
  return '';
}
// Explicit identity only; never infer a product from a repeated display name.
export function exactProduct(catalog,id){
  return id==null?null:(catalog||[]).find(g=>g.id===id)||null;
}
