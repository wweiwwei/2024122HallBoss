export default class TSUtil {

    static deepCopy<T extends Array<T> | any>(sourceData: T): T {
        if (Array.isArray(sourceData)) {
            return sourceData.map(item => TSUtil.deepCopy(item)) as T
        }
        if (typeof sourceData === 'object') {
            const obj: T = {} as T
            // @ts-ignore
            Reflect.setPrototypeOf(obj, sourceData.__proto__)
            for (let key in sourceData) {
                if ((typeof sourceData[key] === 'object') && sourceData[key] !== null) {
                    obj[key] = TSUtil.deepCopy(sourceData[key])
                } else {
                    obj[key] = sourceData[key]
                }
            }
            return obj
        }
        return sourceData;
    }

}