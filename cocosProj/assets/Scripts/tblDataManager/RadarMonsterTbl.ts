import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarMonsterTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**怪物id*/
	public monsterStaff :number[]=[];
	/**奖励*/
	public rewards :number[]=[];
	/**队伍名称*/
	public name :string;
	/**队伍名称*/
	public text :string;
	/**星级*/
	public star :number;
	/**权重*/
	public weight :number;
	/**攻击力系数*/
	public attackRate :number;
	/**血量系数万分比*/
	public lifeRate :number;
	/**玩家可上阵人数限制*/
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
			
			var ss :string[] = strs[1].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.monsterStaff.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.rewards.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.name=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.star=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.weight=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.attackRate=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.lifeRate=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.limit=parseInt(strs[9]);
		}
	}


	public create():RadarMonsterTbl
	{
		return new RadarMonsterTbl();
	}
}