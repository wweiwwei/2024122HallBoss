import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EventMapTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**地图名字*/
	public Name :string;
	/**地图名字*/
	public text :string;
	/**地图类型*/
	public mapType :number;
	/**地图等级*/
	public mapLevel :number;
	/**解锁条件*/
	public Condition :number;
	/**包含事件ID*/
	public EventIds :number[]=[];
	/**探索时长*/
	public Time :number;
	/**必得奖励*/
	public Reward :number[]=[];
	/**随机奖励*/
	public RandomReward :number[]=[];
	/**随机奖励概率*/
	public RandomProbability :number[]=[];
	/**员工上阵等级需求*/
	public LvRequire :number;
	/**刷新权重*/
	public Weight :number;
	/**资源名*/
	public Pic :string;
	/**品质*/
	public Quality :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.mapType=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.mapLevel=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Condition=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.EventIds.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			this.Time=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RandomReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RandomProbability.push(parseInt(ss[i]));
			}
		}
		
		if(str[11]!=null)
		{
			this.LvRequire=parseInt(strs[11]);
		}
		
		if(str[12]!=null)
		{
			this.Weight=parseInt(strs[12]);
		}
		
		if(str[13]!=null)
		{
			this.Pic=strs[13];
		}
		
		if(str[14]!=null)
		{
			this.Quality=parseInt(strs[14]);
		}
	}


	public create():EventMapTbl
	{
		return new EventMapTbl();
	}
}