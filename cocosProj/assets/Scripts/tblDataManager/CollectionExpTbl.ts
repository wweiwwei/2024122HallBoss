import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class CollectionExpTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**品质*/
	public quality :number;
	/**等级*/
	public Lv :number;
	/**所需碎片*/
	public exp :number;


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
			this.Lv=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.exp=parseInt(strs[3]);
		}
	}


	public create():CollectionExpTbl
	{
		return new CollectionExpTbl();
	}
}