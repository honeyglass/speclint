class Base {
	declare _value: string;
	get value() {
		return this._value;
	}
}

class Child extends Base {
	set value(value: string) {
		this._value = value;
	}
}
export {Child};
