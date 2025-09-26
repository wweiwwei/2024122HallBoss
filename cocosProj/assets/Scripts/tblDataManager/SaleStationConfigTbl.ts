import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SaleStationConfigTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键，可以随便改*/
	public id :number;
	/**配置说明*/
	public tip :string;
	/**装填字段*/
	public field :string;
	/**配置值*/
	public config :string[]=[];
	/**是否数字*/
	public isNumber :number;
	/**是否数组*/
	public isArray :number;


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
			this.field=strs[2];
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.config.push(ss[i]);
			}
		}
		
		if(str[4]!=null)
		{
			this.isNumber=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.isArray=parseInt(strs[5]);
		}
	}


	public create():SaleStationConfigTbl
	{
		return new SaleStationConfigTbl();
	}
}