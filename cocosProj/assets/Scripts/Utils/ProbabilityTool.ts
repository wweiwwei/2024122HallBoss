export default class ProbabilityTool {

    /**
    * 输入事件发生的概率，获取事件是否发生
    * 
    */
    public static isHappend(p: number) {
        return Math.random() < p;
    }

    /**
    * 获取介于min和max之间的随机整数
    * 
    */
    public static getRandomInt(min: number, max: number) {
        return Math.floor(Math.random() * (max + 1 - min) + min);
    }

    public static getRandomNumber(min: number, max: number) {
        return Math.random() * (max - min) + min;
    }

    /**
    * 传入概率数组，返回发生的事件
    * 例如三个事件发生概率为0.1，0.3，0.6，传入数组[0.1，0.3，0.6], 没有结果默认返回数组最大的索引
    * 
    */
    public static getHappendIndex(arr: number[]) {
        const rd = Math.random();
        let accP = 0;
        for (let i = 0; i < arr.length; i++) {
            accP += arr[i];
            if (rd < accP) {
                return i;
            }
        }
        return 0;
    }

    public static getHappendIndexWitWeight(weight: number[]) {
        let TotalWeight = 0;
        weight.forEach(w => {
            TotalWeight += w;
        })
        const pArr = [];
        weight.forEach(w => {
            pArr.push(w / TotalWeight);
        })
        return ProbabilityTool.getHappendIndex(pArr);
    }

    /**
    * 模拟多次随机，获取事件发生的次数
    * @param times 随机次数
    * @param p 概率
    */
    public static multiTimesRandomCount(times: number, p: number) {
        if (times < 1000) {
            let count = 0;
            for (let i = 0; i < times; i++) {
                if (ProbabilityTool.isHappend(p)) {
                    count++;
                }
            }
            return count;
        } else {
            return Math.floor(p * times);
        }
    }

    /**
    * 获取数组中的随机元素，如果是空数组返回null
    * 
    */
    //    public static getRandomElementFromArray<T>(arr:Array<T>){
    //        if(arr.length===0)return null;
    //        const index = Math.floor(arr.length * Math.random());
    //        return arr[index]
    //    }
}