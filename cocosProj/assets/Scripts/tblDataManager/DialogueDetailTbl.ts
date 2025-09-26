import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class DialogueDetailTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**角色id*/
	public RoleId :number;
	/**内容*/
	public Content :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.RoleId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Content=strs[2];
		}
	}


	public create():DialogueDetailTbl
	{
		return new DialogueDetailTbl();
	}
}