import { CodeResult } from "../Types"

const tblToolTemplate =
    `package com.TablePool;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class TblTool {

    public static Long getLong(String c){
        try {
            return c.equals("?")?-1:Long.parseLong(c);
        }catch (Exception e){
            e.printStackTrace();
            return -1L;
        }
    }

    public static String getString(String c){
        return c.equals("?")?"":c;
    }

    public static List<Long> getLongList(String c){
        return c.equals("?")? new ArrayList() : Arrays.stream(c.split("\\\\|")).map(String::trim).map(Long::parseLong).collect(Collectors.toList());
    }

    public static List<String> getStringList(String c){
        return c.equals("?")? new ArrayList() : Arrays.stream(c.split("\\\\|")).collect(Collectors.toList());
    }

}
`

const generateCode = (): CodeResult[] => {
    return [{
        code: tblToolTemplate,
        name: "TblTool.java",
    }]
}

export default { generateCode };