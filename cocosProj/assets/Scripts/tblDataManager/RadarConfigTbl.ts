import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarConfigTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**雷达配置*/
	public config :number[]=[];
	/**备注*/
	public tip :string;
	/**装配字段名*/
	public field :string;
	/**是否单值*/
	public singleValue :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			
			var ss :string[] = strs[1].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.config.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			this.tip=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.field=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.singleValue=parseInt(strs[4]);
		}
	}


	public create():RadarConfigTbl
	{
		return new RadarConfigTbl();
	}
}