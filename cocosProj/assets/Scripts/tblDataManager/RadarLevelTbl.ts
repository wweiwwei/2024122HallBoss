import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarLevelTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**雷达等级*/
	public level :number;
	/**升级消耗物品*/
	public items :number[]=[];
	/**最大存储任务数*/
	public maxStorage :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.level=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.items.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.maxStorage=parseInt(strs[3]);
		}
	}


	public create():RadarLevelTbl
	{
		return new RadarLevelTbl();
	}
}