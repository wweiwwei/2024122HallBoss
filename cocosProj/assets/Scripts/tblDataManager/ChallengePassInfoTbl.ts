import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ChallengePassInfoTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**章节*/
	public Chapter :number;
	/**队名*/
	public Name :string;
	/**敌人*/
	public Staff :number[]=[];
	/**地图名*/
	public MapName :string;
	/**地图名*/
	public text :string;
	/**金币奖励*/
	public Coin :number;
	/**钻石奖励*/
	public Diamond :number;
	/**道具奖励*/
	public Item :number[]=[];
	/**宝箱奖励*/
	public Chest :number[]=[];
	/**挑战等级*/
	public MissionLevel :number;
	/**总谈判*/
	public All :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Chapter=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Name=strs[2];
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Staff.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.MapName=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.text=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.Coin=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Diamond=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Item.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Chest.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			this.MissionLevel=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.All=parseInt(strs[11]);
		}
	}


	public create():ChallengePassInfoTbl
	{
		return new ChallengePassInfoTbl();
	}
}