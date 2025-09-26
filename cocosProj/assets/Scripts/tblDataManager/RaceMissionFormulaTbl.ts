import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RaceMissionFormulaTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**材料名称*/
	public Name :string;
	/**类型*/
	public Type :number;
	/**解锁等级*/
	public Level :number;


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
			this.Type=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Level=parseInt(strs[3]);
		}
	}


	public create():RaceMissionFormulaTbl
	{
		return new RaceMissionFormulaTbl();
	}
}