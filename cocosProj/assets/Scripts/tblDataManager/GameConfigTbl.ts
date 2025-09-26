import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class GameConfigTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键，可以随便改*/
	public id :number;
	/**配置说明*/
	public tip :string;
	/**配置值*/
	public config :string[]=[];
	/**配置路径（程序配置，策划不要修改）*/
	public configPath :string;
	/**转换器（程序配置，策划不要修改）*/
	public adaptor :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.tip=strs[1];
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.config.push(ss[i]);
			}
		}
		
		if(str[3]!=null)
		{
			this.configPath=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.adaptor=strs[4];
		}
	}


	public create():GameConfigTbl
	{
		return new GameConfigTbl();
	}
}