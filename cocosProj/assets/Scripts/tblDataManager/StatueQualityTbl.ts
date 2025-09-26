import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class StatueQualityTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**神像物品品质*/
	public quality :number;
	/**最低对应等级*/
	public level :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.quality=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.level=parseInt(strs[2]);
		}
	}


	public create():StatueQualityTbl
	{
		return new StatueQualityTbl();
	}
}