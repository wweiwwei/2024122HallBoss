
const UnShortening=new Set([

    30011,//铁钉
    30012,//铁锤
    30019,//录用通知
    30059,//技能点
    30060,//金矿镐
    30061,//赞
    30062,//环保购物袋

    30017,//s万能碎片
    30018,//ss万能碎片
    30020,//技能锁定券
    30033,//虎虎生威
])
//当数量过多时物品数是否需要简略展示
export function IsUnShortening(id:number):boolean{
    return UnShortening.has(id)
}