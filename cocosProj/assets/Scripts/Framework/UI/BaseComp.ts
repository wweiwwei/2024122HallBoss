import { Dispatcher } from "../Events/Dispatcher";

export default class BaseComp extends cc.Component {

    onLoad() {
        this.autoOnListener();
        this.initOnLoad();
    }

    onDestroy() {
        this.autoOffListener();
        this.releaseOnDestroy();
    }

    initOnLoad() { };

    releaseOnDestroy() { };

    autoOnListener() {
        let map: Map<string, string[]> = Object.getPrototypeOf(this)._autoEventMap;
        if (map !== undefined) {
            map.forEach((value, key) => {
                // console.log(value, key);
                value.forEach(event => {
                    Dispatcher.addEventListener(event, this[key], this);
                })
            })
        }
    }

    autoOffListener() {
        let map: Map<string, string[]> = Object.getPrototypeOf(this)._autoEventMap;
        if (map !== undefined) {
            map.forEach((value, key) => {
                // console.log(value, key);
                value.forEach(event => {
                    Dispatcher.removeEventListener(event, this[key], this);
                })
            })
        }
    }


    /**
     * 分帧执行 Generator 逻辑
     *
     * @param generator 生成器
     * @param duration 持续时间（ms）
     *          每次执行 Generator 的操作时，最长可持续执行时长。
     *          假设值为8ms，那么表示1帧（总共16ms）下，分出8ms时间给此逻辑执行
     */
    _frameLoad(generator: Generator, duration: number) {
        return new Promise<void>((resolve, reject) => {
            const execute = () => {
                let startTime = Date.now();
                for (let iter = generator.next(); ; iter = generator.next()) {
                    if (iter == null || iter.done) {
                        resolve();
                        return;
                    }
                    if (Date.now() - startTime > duration) {
                        this.scheduleOnce(() => {
                            execute();
                        });
                        return;
                    }
                }
            };
            execute();
        })
    }
}