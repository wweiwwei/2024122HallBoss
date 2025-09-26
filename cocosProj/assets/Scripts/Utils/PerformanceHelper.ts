export default class PerformanceHelper{
    public static GetDebounce(cb:Function,interval:number){
        let timer:number;
        return ()=>{
            clearTimeout(timer);
            timer = setTimeout(cb, interval);
        }
    }

    public static GetThrottling(cb:Function,interval:number){
        let prevTime:number = 0;
        return ()=>{
            if(Date.now()>prevTime+interval){
                prevTime = Date.now();
                cb();
            }
        }
    }
}