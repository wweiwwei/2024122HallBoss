import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarTechTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**科技ID*/
	public id :number;
	/**科技名称*/
	public name :string;
	/**科技名称*/
	public text :string;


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
	}


	public create():RadarTechTbl
	{
		return new RadarTechTbl();
	}
}