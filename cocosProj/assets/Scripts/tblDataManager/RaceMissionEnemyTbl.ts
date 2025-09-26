import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RaceMissionEnemyTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**解锁等级*/
	public Level :number;
	/**角色ID*/
	public Role :number[]=[];
	/**谈判能力*/
	public Negotiation :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Level=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Role.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Negotiation.push(parseInt(ss[i]));
			}
		}
	}


	public create():RaceMissionEnemyTbl
	{
		return new RaceMissionEnemyTbl();
	}
}