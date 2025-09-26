import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MineMapTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**砖块类型ID*/
	public TypeId :number;
	/**敲击次数*/
	public Life :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.TypeId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Life=parseInt(strs[2]);
		}
	}


	public create():MineMapTbl
	{
		return new MineMapTbl();
	}
}