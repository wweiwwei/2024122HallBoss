import { CodeResult, TableData } from "../Types"

const configPoolText = `
package com.TablePool;

import com.alibaba.fastjson.JSON;
import com.alibaba.fastjson.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.*;

public class ConfigPool {
    private static ConfigPool instance = new ConfigPool();

    public static ConfigPool getInstance(){
        return instance;
    }

    private ConfigPool(){
        makeTbl();
    }

    private void makeTbl() {
        try {
            String tblText = readFile("/table/table.json");
            JSONObject obj = JSON.parseObject(tblText);
【inits】
        }catch (Exception exception){
            exception.printStackTrace();
        }
    }

    /**
     * 读取配置表文件
     */
    private String readFile(String file) throws Exception {
        List<String> list;
        String encoding = "UTF-8";
        try (InputStreamReader read = new InputStreamReader(
                this.getClass().getResourceAsStream(file), encoding)) {
            list = new ArrayList<>();
            BufferedReader bufferedReader = new BufferedReader(read);
            String txt;
            while ((txt = bufferedReader.readLine()) != null) {
                list.add(txt);
            }
        }
        return list.get(0);
    }

【declares】

【methods】

}
`
const inits =
    `			Arrays.stream(obj.getString("【name】").split("\\n")).forEach(row->{
                【name】 tbl = new 【name】(row);
                【name】List.add(tbl);
                【name】Map.put(tbl.id,tbl);
			});`

const declares =
    `    private final Map<Long,【name】> 【name】Map = new HashMap<>();
	private final List<【name】> 【name】List = new ArrayList<>();`

const methods =
    `    public 【name】 get【name】ById(Long id){ return 【name】Map.get(id); }
	public Map<Long,【name】> get【name】Map(){ return 【name】Map; }
	public List<【name】> get【name】List(){ return 【name】List; }`


const generateCode = (datas: TableData[]): CodeResult[] => {
    const initParts = datas.map(data => inits.replace(/【name】/g, data.name + "Tbl"));
    const declareParts = datas.map(data => declares.replace(/【name】/g, data.name + "Tbl"));
    const methodParts = datas.map(data => methods.replace(/【name】/g, data.name + "Tbl"));
    const code = configPoolText.replace(/【inits】/g, initParts.join("\n"))
        .replace(/【declares】/g, declareParts.join("\n"))
        .replace(/【methods】/g, methodParts.join("\n"));
    return [{ name: "ConfigPool.java", code }]
}

export default { generateCode }