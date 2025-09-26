import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class PetRankUpTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**宠物id*/
	public petId :number;
	/**升阶数*/
	public rank :number;
	/**限定id材料*/
	public fixIdCost :number[]=[];
	/**某一品质材料*/
	public qualityCost :number[]=[];
	/**攻击加成*/
	public atk :number[]=[];
	/**生命加成*/
	public hp :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.petId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.rank=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.fixIdCost.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.qualityCost.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.atk.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.hp.push(parseInt(ss[i]));
			}
		}
	}


	public create():PetRankUpTbl
	{
		return new PetRankUpTbl();
	}
}