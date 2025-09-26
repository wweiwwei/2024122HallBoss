//英文
enum ArenaTips_en {

}

//中文
enum ArenaTips_ch {
    text1 = "达到财大气粗才可以解锁!",
    text2 = "未解锁",
    text3 = "剩余挑战次数：",
    text4 = "正在结算中，竞技场开放时间为9点到21点",
    text5 = "结算倒计时：",
    text6 = "赛季已结束",
    text7 = "竞赛剩余时间：",
    text8 = "请求竞技场信息失败",
    text9 = "钻石数量不足",
    text10 = "已达到最大购买数量",
    text11 = "已达到最小购买数量",
    text12 = "可购买",
    text13 = "次挑战次数",
    text14 = "已无购买次数！",
    text15 = "积分",
}


export class ArenaTips {
    static lang = "ch"

    static GetLang() {
        // if (this.lang == "ch") {
        //     return ArenaTips_ch;
        // } else {
        //     return ArenaTips_en;
        // }
        return ArenaTips_ch;
    }

    static SetLang(lang: string) {
        this.lang = lang;
    }
}