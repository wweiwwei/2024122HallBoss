import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class UpStarTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**星级*/
	public Star :number;
	/**消耗同名卡数*/
	public Number :number;
	/**S级消耗万能碎片*/
	public Ups :number;
	/**SS级消耗万能碎片*/
	public Upss :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Star=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Number=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Ups=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Upss=parseInt(strs[4]);
		}
	}


	public create():UpStarTbl
	{
		return new UpStarTbl();
	}
}