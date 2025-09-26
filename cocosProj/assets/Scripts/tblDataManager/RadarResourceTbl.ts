import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarResourceTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**名称*/
	public name :string;
	/**文本*/
	public text :string;
	/**奖励*/
	public reward :number[]=[];
	/**资源点等级*/
	public level :number;
	/**刷新权重*/
	public weight :number;
	/**解锁等级*/
	public unlock :number;
	/**花费时间（分钟）*/
	public time :number;
	/**人数限制*/
	public limit :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.level=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.weight=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.unlock=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.time=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.limit=parseInt(strs[8]);
		}
	}


	public create():RadarResourceTbl
	{
		return new RadarResourceTbl();
	}
}