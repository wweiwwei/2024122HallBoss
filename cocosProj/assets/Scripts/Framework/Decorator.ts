export function message(event: string | string[]): MethodDecorator {
    return (target: Object, propertyName: string, descriptor: PropertyDescriptor) => {
        if (!target.hasOwnProperty('_autoEventMap')) {
            target['_autoEventMap'] = new Map<string, string[]>();
        }

        if (event instanceof Array) {
            target['_autoEventMap'].set(propertyName, event);
        } else {
            target['_autoEventMap'].set(propertyName, [event]);
        }
    }
}

export function CLICKLOCK(seconds: number, isShowTips = true) {
    return function (target, methodName: string, descriptor: PropertyDescriptor) {
        let oldMethod = descriptor.value
        let lastClickTime = Date.now();
        descriptor.value = function (...args: any[]) {
            if (Date.now() < lastClickTime + seconds * 1000) {
                // if (isShowTips) {
                //     ToastHelper.showTip("老板您点击太快了！");
                // }
                return;
            }
            lastClickTime = Date.now();
            oldMethod.apply(this, args);
        }
        return descriptor
    }
}

export function Check(check: (succ?: Function) => void) {
    return function (target, methodName: string, descriptor: PropertyDescriptor) {
        let oldMethod = descriptor.value
        descriptor.value = function (...args: any[]) {
            check(() => {
                oldMethod.apply(this, args)
            })
        }
        return descriptor
    }
}

/**
 * 防抖
 * @param delay 延迟毫秒
 * @returns 
 */
export function Debounce(delay: number) {
    return function (target, methodName: string, descriptor: PropertyDescriptor) {
        let oldMethod = descriptor.value;
        let timer = null;
        descriptor.value = function (...args: any[]) {
            if (timer) {
                clearTimeout(timer)
            }
            timer = setTimeout(() => {
                oldMethod.apply(this, args)
            }, delay);
        }
        return descriptor;
    }
}

const BaseCurrencyIds = [0, 1, 2]
// const StatueIds = (ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueItemTbl()) as StatueItemTbl[]).map(m => m.id);
export function ItemIdCheck() {
    return function (target, methodName: string, descriptor: PropertyDescriptor) {
        let oldMethod = descriptor.value
        descriptor.value = function (...args: any[]) {
            if (BaseCurrencyIds.includes(args[0])) {
                console.error(`三种基础货币使用PlayerManager改变数量`)
            }
            // if (StatueIds.includes(args[0])) {
            //     console.error(`神像幸运物在GodManager改变数量`)
            // }
            oldMethod.apply(this, args)
        }
        return descriptor
    }
}