export class Dispatcher {

    private static dispatcher: { [id: string]: EventMap } = {};

    /**
     * 加侦听
     * @param type 消息名称
     * @param listenner 回调函数
     * @param caller 回调绑定对象
     */
    public static addEventListener(type: string, listener: Function, caller: any): void {
        if (!this.dispatcher[type]) {
            this.dispatcher[type] = new EventMap();
        }
        this.dispatcher[type].add(listener, caller);
    }

    /**
     * 移除侦听
     */
    public static removeEventListener(type: string, listener: Function, caller: any): void {
        if (!this.dispatcher[type]) {
            return;
        }
        this.dispatcher[type].remove(listener, caller);
        if (this.dispatcher[type].isEmpty()) {
            delete this.dispatcher[type];
        }
    }

    /**
     * 派发事件
     */
    public static dispatchEvent(event: string, data: any = []): Boolean {
        // Logger.inform("event", `${event}`);
        // if (data.length > 0) {
        //     console.log("eventData");
        //     console.log(data);
        // }
        if (!this.dispatcher[event]) {
            return;
        }
        data.push(event);
        this.dispatcher[event].do(data);
    }


    public static showEventMap() {
        console.log(this.dispatcher);
    }
}

class EventMap {

    private _map = new Map<Function, Set<any>>();

    add(listener: Function, caller: any) {
        const set = this._map.get(listener);
        if (set == null) {
            this._map.set(listener, new Set([caller]));
        } else {
            set.add(caller);
        }
    }

    remove(listener: Function, caller: any) {
        const set = this._map.get(listener);
        if (set == null) {
            return;
        } else {
            set.delete(caller);
            if (set.size == 0) {
                this._map.delete(listener);
            }
        }
    }

    isEmpty() {
        return this._map.size == 0;
    }

    do(data: any) {
        this._map.forEach((set, f) => {
            set.forEach(caller => {
                if (caller) {
                    try {
                        f.apply(caller, data);
                    } catch (e) {
                        console.log(e);
                    }
                }
            })
        })
    }

}
