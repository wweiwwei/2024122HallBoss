//英文
enum RadarTips_en {

}

//中文
enum RadarTips_ch {
    text1 = "MultilingualAllCode.RadarTips_ch.text1",
    text2 = "一天可以购买xxx_1体力",
    text3 = "已经有在进行中的任务了",
    text4 = "今日完成的任务已经达到上限",
    text5 = "体力不足",
    text6 = "信号等级已满",
    text7 = "体力已满",
    text8 = "还不可以挑战",
    text9 = "不可重复挑战",
    text10 = "信号极差！",
    text11 = "信号较好！",
    text12 = "信号非常好！",
    text13 = "一天可购买xxx_1体力",
    text14 = "占领雷达探索之后开启",
}


export class RadarTips {
    static lang = "ch"

    static GetLang() {
        // if (this.lang == "ch") {
        //     return ArenaTips_ch;
        // } else {
        //     return ArenaTips_en;
        // }
        return RadarTips_ch;
    }

    static SetLang(lang: string) {
        this.lang = lang;
    }
}