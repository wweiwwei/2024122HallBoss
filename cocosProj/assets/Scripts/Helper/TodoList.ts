export default class TodoList {

    private static _instance: TodoList;

    public static get s_instance(): TodoList {
        if (!TodoList._instance) {
            TodoList._instance = new TodoList();
        }
        return TodoList._instance;
    }

    private todo: { [key: string]: Function[] } = {};

    /**
    * 注册一个todo队列
    * @param key todo类型，不同的类型会在不同的场景下调用，例如MAIN_UI_START会在主场景开始时调用
    * @param Func 注册的回调函数
    * 
    */
    Register(key: string, Func: Function) {
        if (!this.todo[key]) {
            this.todo[key] = [];
        }
        this.todo[key].push(Func);
    }

    /**
    * 运行该key类型下的队列中注册的回调
    * @param key todo类型，不同的类型会在不同的场景下调用，例如MAIN_UI_START会在主场景开始时调用
    * 
    */
    Next(key: string) {
        if (this.todo[key]) {
            if (this.todo[key].length > 0) {
                const func = this.todo[key].shift();
                if (func) func();
            } else {
                delete this.todo[key];
            }
        }
        return;
    }

}

export enum TodoKeys {
    CHARGE = "CHARGE",
    MAIN_UI_START = "MAIN_UI_START",
}