import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BuffConfigTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键*/
	public id :number;
	/**buff类型编号*/
	public buffType :number;
	/**配置说明*/
	public tip :string;
	/**buff计算公式*/
	public config :string;
	/**竞速buff计算公式*/
	public raceConfig :string;
	/**最终数据类型*/
	public finalType :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.buffType=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.tip=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.config=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.raceConfig=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.finalType=strs[5];
		}
	}


	public create():BuffConfigTbl
	{
		return new BuffConfigTbl();
	}
}