import GameDef from "../Config/GameDef";

export default class numToString {
    private static _instance: numToString;

    public static get s_instance(): numToString {
        if (!numToString._instance) {
            numToString._instance = new numToString();
        }

        return numToString._instance;
    }
    public getNumStringOn10000(num: number, fixedNum?: number) {
        if (num < 10000) {
            return Math.floor(num) + "";
        }
        return this.getNumString(num, fixedNum)
    }
    public getNumString(num: number, fixedNum?: number) {
        let fd: number = 1;
        if (fixedNum) {
            fd = fixedNum;
        }

        if (num >= 0)
            return this.frontNum(num, fd)
        else if (num < 0)
            return this.negativeNum(num, fd)


    }

    frontNum(num, fd) {
        if (num < 1000) {
            return Math.floor(num) + "";
        }
        else if (num < 1000000) {
            //k
            return this.toFixed(num / 1000, fd) + "K";
        }
        else if (num < 1000000000) {
            //m
            return this.toFixed(num / 1000000, fd) + "M";
        }
        else if (num < 1000000000000) {
            //g
            return this.toFixed(num / 1000000000, fd) + "G";
        }
        else if (num < 1000000000000000) {
            //t
            return this.toFixed(num / 1000000000000, fd) + "T";
        }
        else if (num < 1000000000000000000) {
            //p
            return this.toFixed(num / 1000000000000000, fd) + "P";
        }
        else if (num < 1000000000000000000000) {
            //e
            return this.toFixed(num / 1000000000000000000, fd) + "E";
        }
        else if (num < 1000000000000000000000000) {
            //z
            return this.toFixed(num / 1000000000000000000, fd) + "Z";
        }
        else if (num < 1000000000000000000000000000) {
            //y
            return this.toFixed(num / 1000000000000000000000000, fd) + "Y";
        }
        else if (num < 1000000000000000000000000000000) {
            //b
            return this.toFixed(num / 1000000000000000000000000000, fd) + "B";
        }
        else if (num < 1000000000000000000000000000000000) {
            //n
            return this.toFixed(num / 1000000000000000000000000000000, fd) + "N";
        }
        else {
            //d
            return this.toFixed(num / 1000000000000000000000000000000000, fd) + "D";
        }
    }

    negativeNum(num, fd) {
        if (num > -1000) {
            return Math.floor(num) + "";
        }
        else if (num > -1000000) {
            //k
            return this.toFixed(num / 1000, fd) + "K";
        }
        else if (num > -1000000000) {
            //m
            return this.toFixed(num / 1000000, fd) + "M";
        }
        else if (num > -1000000000000) {
            //g
            return this.toFixed(num / 1000000000, fd) + "G";
        }
        else if (num > -1000000000000000) {
            //t
            return this.toFixed(num / 1000000000000, fd) + "T";
        }
        else if (num > -1000000000000000000) {
            //p
            return this.toFixed(num / 1000000000000000, fd) + "P";
        }
        else if (num > -1000000000000000000000) {
            //e
            return this.toFixed(num / 1000000000000000000, fd) + "E";
        }
        else if (num > -1000000000000000000000000) {
            //z
            return this.toFixed(num / 1000000000000000000, fd) + "Z";
        }
        else if (num > -1000000000000000000000000000) {
            //y
            return this.toFixed(num / 1000000000000000000000000, fd) + "Y";
        }
        else if (num > -1000000000000000000000000000000) {
            //b
            return this.toFixed(num / 1000000000000000000000000000, fd) + "B";
        }
        else if (num > -1000000000000000000000000000000000) {
            //n
            return this.toFixed(num / 1000000000000000000000000000000, fd) + "N";
        }
        else {
            //d
            return this.toFixed(num / 1000000000000000000000000000000000, fd) + "D";
        }
    }

    public getNumStringMoreDetail(num: number, fixedNum?: number) {
        let fd: number = 1;
        if (fixedNum) {
            fd = fixedNum;
        }

        if (num < 1000000) {
            return Math.floor(num) + "";
        }
        else if (num < 1000000000) {
            //k
            return this.toFixed(num / 1000, fd) + "K";
        }
        else if (num < 1000000000000) {
            //m
            return this.toFixed(num / 1000000, fd) + "M";
        }
        else if (num < 1000000000000000) {
            //g
            return this.toFixed(num / 1000000000, fd) + "G";
        }
        else if (num < 1000000000000000000) {
            //t
            return this.toFixed(num / 1000000000000, fd) + "T";
        }
        else if (num < 1000000000000000000000) {
            //p
            return this.toFixed(num / 1000000000000000, fd) + "P";
        }
        else if (num < 1000000000000000000000000) {
            //e
            return this.toFixed(num / 1000000000000000000, fd) + "E";
        }
        else if (num < 1000000000000000000000000000) {
            //z
            return this.toFixed(num / 1000000000000000000, fd) + "Z";
        }
        else if (num < 1000000000000000000000000000000) {
            //y
            return this.toFixed(num / 1000000000000000000000000, fd) + "Y";
        }
        else if (num < 1000000000000000000000000000000000) {
            //b
            return this.toFixed(num / 1000000000000000000000000000, fd) + "B";
        }
        else {
            //d
            return this.toFixed(num / 1000000000000000000000000000000000, fd) + "D";
        }

    }

    toFixed(num: number, s: number): String {
        let str = num.toString();
        let index = str.indexOf(".")
        if (index == -1) {
            return str + ".0";
        } else {
            return str.substr(0, index + s + 1);
        }
    }

    public getTimeString(time: number): string {
        let result = "";
        let hour = Math.floor(time / GameDef.OneHour);
        let minute = Math.floor(time / GameDef.OneMinute) % 60;
        let sec = Math.floor(time / 1000) % 60;
        result += (hour > 9 ? hour : ("0" + hour)) + ":";
        result += (minute > 9 ? minute : ("0" + minute)) + ":";
        result += sec > 9 ? sec : ("0" + sec);
        return result;
    }

    getTimeStringInMinute(time: number) {
        let result = "";
        let minute = Math.floor(time / GameDef.OneMinute);
        let sec = Math.floor(time / 1000) % 60;
        result += (minute > 9 ? minute : ("0" + minute)) + ":";
        result += sec > 9 ? sec : ("0" + sec);
        return result;
    }

    static getDiv100String(num: number) {
        if (num < 10) {
            return "0.0" + num
        } else if (num < 100) {
            return "0." + num
        } else {
            return Math.floor(num / 100).toString() + "." + num.toString().slice(-2)
        }
    }
}