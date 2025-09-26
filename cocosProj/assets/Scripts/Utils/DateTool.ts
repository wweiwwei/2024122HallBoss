import GameDataManager from "../DataManager/GameDataManager";

export default class DateTool {

    public static OneSecond: number = 1000;
    public static OneMinute: number = 60000;
    public static OneHour: number = 3600000;
    public static OneDay: number = 86400000;
    public static OneWeek: number = 86400000 * 7;
    // 当前时区相对于格林威治时间的偏差，用于计算是否超过0点；当前为北京时间，东八区
    public static TimeArea: number = 28800000;
    // 时区字符串
    public static TimeaAreaStr: string = " GMT+0800";
    // 游戏刷新事件，目前设置为凌晨0点
    public static GameRefreshTime: number = 0;

    /**
    * 是否是新的一天，已封装时区和游戏刷新时间
    * 
    */
    public static IsNextDay(oldTime: number, newTime: number): boolean {
        const currentTime = DateTool.TimeArea + newTime - DateTool.GameRefreshTime;
        const lastTime = DateTool.TimeArea + oldTime - DateTool.GameRefreshTime;
        const currentPassDay = Math.floor(currentTime / DateTool.OneDay);
        const lastPassDay = Math.floor(lastTime / DateTool.OneDay);
        return currentPassDay > lastPassDay;
    }

    /**
    * 获取hh:mm:ss格式的日期字符串
    * 
    */
    public static formatMillisecondTohhmmss(millisecond: number) {
        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        const hourStr = String(Math.floor(millisecond / DateTool.OneHour));
        const minuteStr = String(Math.floor(millisecond / DateTool.OneMinute % 60));
        const secondStr = String(Math.floor(millisecond / DateTool.OneSecond % 60));
        return `${padZero(hourStr)}:${padZero(minuteStr)}:${padZero(secondStr)}`;
    }

    /**
    * 获取mm:ss格式的日期字符串
    * 
    */
    public static formatMillisecondTommss(millisecond: number) {
        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        // const hourStr = String(Math.floor(millisecond / DateTool.OneHour));
        const minuteStr = String(Math.floor(millisecond / DateTool.OneMinute));
        const secondStr = String(Math.floor(millisecond / DateTool.OneSecond % 60));
        return `${padZero(minuteStr)}:${padZero(secondStr)}`;
    }

    /**
    * 获取xx小时xx分钟的字符串
    * 
    */
    public static formatToHHMM(millisecond: number) {
        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        const hour = Math.floor(millisecond / DateTool.OneHour);
        const minute = Math.floor(millisecond / DateTool.OneMinute % 60);
        const hourStr = hour > 0 ? LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text2, [hour.toString()])) : "";
        const minuteStr = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text3, [padZero(minute.toString())]));
        return hourStr + minuteStr;
    }

    /**
    * 获取xx天xx小时的字符串
    * 
    */
    public static formatToDDHH(millisecond: number) {
        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        const day = Math.floor(millisecond / DateTool.OneDay);
        const hour = Math.floor(millisecond / DateTool.OneHour % 24);
        const dayStr = day > 0 ? LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text1, [day.toString()])) : "";
        const hourStr = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text2, [padZero(hour.toString())]));
        return dayStr + hourStr;
    }

    /**
    * 获取xx天xx小时xx分钟的字符串
    * 
    */
    public static formatToDDHHMM(millisecond: number) {
        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        const day = Math.floor(millisecond / DateTool.OneDay);
        const hour = Math.floor(millisecond / DateTool.OneHour % 24);
        const minute = Math.floor(millisecond / DateTool.OneMinute % 60);
        const dayStr = day > 0 ? LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text1, [day.toString()])) : "";
        const hourStr = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text2, [padZero(hour.toString())]));
        const minuteStr = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text3, [padZero(minute.toString())]));
        return dayStr + hourStr + minuteStr;
    }

    /**
    * 从终止日期的字符串获取剩余的天数和小时
    * 
    */
    public static getRemainTimeStr(str: string) {
        const stamp = new Date(str).valueOf();
        const remainTime = stamp - Date.now();
        return this.formatToDDHH(remainTime);
    }

    /**
    * 获取当日已经度过的毫秒数，封装了时区计算
    * 
    */
    public static getDayTime(time: number) {
        return (time + DateTool.TimeArea) % DateTool.OneDay;
    }

    /**
    * 获取今日结束剩余的毫秒数，封装了时区计算
    * 
    */
    public static getTodayRemainTime(time: number) {
        return DateTool.OneDay - (time + DateTool.TimeArea) % DateTool.OneDay;
    }

    /**
    * 获取当天零点的时间戳
    * 
    */
    public static getTodayStartTime(millisecond: number) {
        return millisecond - DateTool.getDayTime(millisecond)
    }
    /**
     * now是base的第几天,同一天视为1
     * @param base 作为基准的时间
     * @param now 
     */
    public static getDayCount(base: number, now: number) {
        let baseStart = this.getTodayStartTime(base)
        let nowStart = this.getTodayStartTime(now)
        let d = (nowStart - baseStart) / DateTool.OneDay
        return d + 1
    }
    public static getSecondPass(oldTime: number, newTime: number) {
        return (newTime - oldTime) / DateTool.OneSecond;
    }

    public static getMinutePass(oldTime: number, newTime: number) {
        return (newTime - oldTime) / DateTool.OneMinute;
    }

    public static getHourPass(oldTime: number, newTime: number) {
        return (newTime - oldTime) / DateTool.OneHour;
    }

    public static getDayPass(oldTime: number, newTime: number) {
        return (newTime - oldTime) / DateTool.OneDay;
    }

    public static getTodayWeeHourPass() {
        let nowTime = GameDataManager.s_instance.getDateNow();
        return nowTime - DateTool.getDayTime(nowTime);
    }
    //获取当周结束时的时间戳
    public static getWeekEndingTime(millisecond: number) {
        let week = this.getWeekCountFromGMT(millisecond)
        let time = (week - 1) * DateTool.OneWeek - DateTool.TimeArea + DateTool.OneDay * 4
        // console.log(`当前是第${week}周，周结束时间是${time}`)
        return time
    }
    //获取当前是格林威治时间的第几周
    public static getWeekCountFromGMT(millisecond: number) {
        let t = Math.ceil((millisecond + DateTool.TimeArea + DateTool.OneDay * 3) / DateTool.OneWeek)
        return t
    }
    /**
  * 获取xx天xx小时的字符串
  * 
  */
    public static formatToDDHHEnglish(millisecond: number) {
        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        const day = Math.floor(millisecond / DateTool.OneDay);
        const hour = Math.floor(millisecond / DateTool.OneHour % 24);
        const min = Math.floor(millisecond / DateTool.OneMinute % 60);
        const dayStr = day > 0 ? `${day}d` : "";
        const hourStr = `${padZero(hour.toString())}h`;
        const minStr = day > 0 ? "" : `${padZero(min.toString())}m`;
        return dayStr + hourStr + minStr;
    }

    /**
    * 获取Banner的时间字符串，xx天xx小时，如果在一天以内则显示xx小时xx分钟
    * 
    */
    public static getBannerTimeLabel(millisecond: number) {
        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        const day = Math.floor(millisecond / DateTool.OneDay);
        const hour = Math.floor(millisecond / DateTool.OneHour % 24);
        const min = Math.floor(millisecond / DateTool.OneMinute % 60);
        const dayStr = day > 0 ? LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text1, [day.toString()])) : "";
        const hourStr = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text2, [padZero(hour.toString())]));
        const minStr = day > 0 ? "" : LanguageTool.paramAppend(MultilingualAllCode.DateTool.text3, [padZero(min.toString())]);
        return dayStr + hourStr + minStr;
    }

    /**
    * 获取xx天xx小时xx分钟多少秒的字符串
    * 
    */
    public static formatToDDHHMMSS(millisecond: number) {
        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        const day = Math.floor(millisecond / DateTool.OneDay);
        const hour = Math.floor(millisecond / DateTool.OneHour % 24);
        const minute = Math.floor(millisecond / DateTool.OneMinute % 60);
        const second = new Date(millisecond).getSeconds();
        const dayStr = day > 0 ? LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text1, [day.toString()])) : "";
        const hourStr = hour > 0 ? LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text2, [padZero(hour.toString())])) : "";
        const minuteStr = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text3, [padZero(minute.toString())]));
        const secondStr = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text4, [padZero(second.toString())]));
        // console.log("dayStr:", dayStr);
        // console.log("hourStr:", hourStr);
        // console.log("minuteStr:", minuteStr);
        // console.log("secondStr:", secondStr);

        return dayStr + hourStr + minuteStr + secondStr;
    }

    public static getHHMMSS(millisecond: number) {
        const hour = Math.floor(millisecond / DateTool.OneHour);
        const minute = Math.floor(millisecond / DateTool.OneMinute % 60);
        const second = new Date(millisecond).getSeconds();
        const hourEx = (hour <= 0 ? '00' : (hour < 10 ? '0' + hour : hour)).toString()
        const minuteEx = (minute <= 0 ? '00' : (minute < 10 ? '0' + minute : minute)).toString()
        const secondEx = (second <= 0 ? '00' : (second < 10 ? '0' + second : second)).toString()
        return { hour, minute, second, hourEx, minuteEx, secondEx };
    }

    public static formatColonToDDHHMMSS(millisecond: number) {
        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        const day = Math.floor(millisecond / DateTool.OneDay);
        const hour = Math.floor(millisecond / DateTool.OneHour % 24);
        const minute = Math.floor(millisecond / DateTool.OneMinute % 60);
        const second = new Date(millisecond).getSeconds();
        const dayStr = day > 0 ? `${day}:` : "";
        const hourStr = hour > 0 ? `${padZero(hour.toString())}:` : "";
        const minuteStr = `${padZero(minute.toString())}:`;
        const secondStr = `${padZero(second.toString())}`;
        return dayStr + hourStr + minuteStr + secondStr;
    }

    public static add0(m) { return m < 10 ? '0' + m : m }
    // 年月日展示
    public static format(shijianchuo) {
        //shijianchuo是整数，否则要parseInt转换
        var time = new Date(shijianchuo);
        var y = time.getFullYear();
        var m = time.getMonth() + 1;
        var d = time.getDate();
        return y + '.' + this.add0(m) + '.' + this.add0(d);
    }

    /**
    * 指定的时间是否在区间中
    * 
    */
    public static isBetween(startTime: number, endTime: number, nowTime: number) {
        return nowTime >= startTime && nowTime <= endTime;
    }

    /**
    * 从日期字符串获取Date对象，自动加上时区
    * 
    */
    public static getDateFromStr(dateStr: string) {
        return new Date(dateStr + DateTool.TimeaAreaStr);
    }

    public static getStamp(stampStr: string) {
        return Number(stampStr);
    }
    public static formatDate(ms: number, format = 'YY-MM-DD hh:mm:ss') {
        let date = new Date(ms);

        let year = date.getFullYear()
        let month = date.getMonth() + 1//月份是从0开始的
        let day = date.getDate()
        let hour = date.getHours()
        let min = date.getMinutes()
        let sec = date.getSeconds()
        let preArr = Array.apply(null, Array(10)).map(function (elem, index) {
            return '0' + index;
        });

        let newTime = format.replace(/YY/g, year.toString())
            .replace(/MM/g, preArr[month] || month)
            .replace(/DD/g, preArr[day] || day)
            .replace(/hh/g, preArr[hour] || hour)
            .replace(/mm/g, preArr[min] || min)
            .replace(/ss/g, preArr[sec] || sec);

        return newTime;
    }
}

/** 提供跟内置的Date相似的接口，但获取的月份，日期，小时等都将锁定在当前游戏设定的时区 */
export class GameDate {

    private _date: Date
    private _stamp: number

    /** 通过时间戳构造 */
    constructor(timeStamp?: number) {
        if (!timeStamp) timeStamp = GameDataManager.s_instance.getDateNow()
        this._stamp = timeStamp
        this._date = new Date(timeStamp + DateTool.TimeArea)
    }

    /** 这个月的第几号 */
    getDate() { return this._date.getUTCDate() }
    /** 星期几，0代表星期天，6代表星期六 */
    getDay() { return this._date.getUTCDay() }
    /** 年 */
    getFullYear() { return this._date.getUTCFullYear() }
    /** 小时 */
    getHours() { return this._date.getUTCHours() }
    /** 毫秒 */
    getMilliseconds() { return this._date.getUTCMilliseconds() }
    /** 分钟 */
    getMinutes() { return this._date.getUTCMinutes() }
    /** 月份，注意这里保持和Date接口一致，所以0代表1月，11代表12月 */
    getMonth() { return this._date.getUTCMonth() }
    /** 秒 */
    getSeconds() { return this._date.getUTCSeconds() }
    /** 时间戳 */
    getTime() { return this._stamp }
    /** 今天已经经过的毫秒数 */
    todayHasPassMillisecond() {
        return DateTool.getDayTime(this._stamp)
    }
    /** 今天剩余的毫秒数 */
    todayRemainMillisecond() {
        return DateTool.getTodayRemainTime(this._stamp)
    }
    /** 今天0点的时间戳 */
    todayStartTime() {
        return DateTool.getTodayStartTime(this._stamp)
    }
    /** 本月1号0点的时间戳 */
    thisMonthBeginTime() {
        const day = this.getDate()
        return this._stamp - (day - 1) * DateTool.OneDay - this.todayHasPassMillisecond()
    }
    /** 获取本月n号0点的时间戳 */
    thisMonthTimeByDay(day: number) {
        return this.thisMonthBeginTime() + DateTool.OneDay * (day - 1)
    }
    format(format = 'YY-MM-DD hh:mm:ss') {
        let year = this.getFullYear()
        let month = this.getMonth() + 1//月份是从0开始的
        let day = this.getDate()
        let hour = this.getHours()
        let min = this.getMinutes()
        let sec = this.getSeconds()
        let preArr = Array.apply(null, Array(10)).map(function (elem, index) {
            return '0' + index;
        });

        let newTime = format.replace(/YY/g, year.toString())
            .replace(/MM/g, preArr[month] || month)
            .replace(/DD/g, preArr[day] || day)
            .replace(/hh/g, preArr[hour] || hour)
            .replace(/mm/g, preArr[min] || min)
            .replace(/ss/g, preArr[sec] || sec);

        return newTime;
    }
}